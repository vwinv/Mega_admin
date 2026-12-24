"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { writeAuditLog } from "@/lib/audit";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ReferrerSchema = z.object({
  name: z.string().trim().min(2, "Nom requis (min. 2 caractères)."),
  legalName: z.string().trim().optional(),
  email: z.string().trim().email("Email invalide.").optional().or(z.literal("")),
  phone: z.string().trim().optional(),
  address: z.string().trim().optional(),
  city: z.string().trim().optional(),
  country: z.string().trim().optional(),
  taxId: z.string().trim().optional(),
  commissionRate: z.string().trim().optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "ARCHIVED"]),
  notes: z.string().trim().optional(),
});

export type ReferrerFormState =
  | {
      errors?: Record<string, string[] | undefined>;
      message?: string;
    }
  | undefined;

function emptyToNull(value?: string) {
  const v = value?.trim();
  return v ? v : null;
}

function parseRate(value?: string) {
  if (!value?.trim()) return null;
  const n = Number(String(value).replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

export async function createReferrer(
  _prev: ReferrerFormState,
  formData: FormData,
): Promise<ReferrerFormState> {
  const user = await requirePermission("apporteurs:creer");

  const parsed = ReferrerSchema.safeParse({
    name: formData.get("name"),
    legalName: formData.get("legalName") || undefined,
    email: formData.get("email") || "",
    phone: formData.get("phone") || undefined,
    address: formData.get("address") || undefined,
    city: formData.get("city") || undefined,
    country: formData.get("country") || "Sénégal",
    taxId: formData.get("taxId") || undefined,
    commissionRate: formData.get("commissionRate") || undefined,
    status: formData.get("status") || "ACTIVE",
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Vérifiez les champs du formulaire.",
    };
  }

  const data = parsed.data;
  const referrer = await prisma.referrer.create({
    data: {
      name: data.name,
      legalName: emptyToNull(data.legalName),
      email: emptyToNull(data.email),
      phone: emptyToNull(data.phone),
      address: emptyToNull(data.address),
      city: emptyToNull(data.city),
      country: emptyToNull(data.country) || "Sénégal",
      taxId: emptyToNull(data.taxId),
      commissionRate: parseRate(data.commissionRate),
      status: data.status,
      notes: emptyToNull(data.notes),
    },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "referrer.created",
    resource: "referrer",
    resourceId: referrer.id,
    metadata: { name: referrer.name },
  });

  revalidatePath("/apporteurs");
  redirect(`/apporteurs/${referrer.id}`);
}

export async function updateReferrer(
  referrerId: string,
  _prev: ReferrerFormState,
  formData: FormData,
): Promise<ReferrerFormState> {
  const user = await requirePermission("apporteurs:modifier");

  const parsed = ReferrerSchema.safeParse({
    name: formData.get("name"),
    legalName: formData.get("legalName") || undefined,
    email: formData.get("email") || "",
    phone: formData.get("phone") || undefined,
    address: formData.get("address") || undefined,
    city: formData.get("city") || undefined,
    country: formData.get("country") || "Sénégal",
    taxId: formData.get("taxId") || undefined,
    commissionRate: formData.get("commissionRate") || undefined,
    status: formData.get("status") || "ACTIVE",
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Vérifiez les champs du formulaire.",
    };
  }

  const data = parsed.data;
  await prisma.referrer.update({
    where: { id: referrerId },
    data: {
      name: data.name,
      legalName: emptyToNull(data.legalName),
      email: emptyToNull(data.email),
      phone: emptyToNull(data.phone),
      address: emptyToNull(data.address),
      city: emptyToNull(data.city),
      country: emptyToNull(data.country) || "Sénégal",
      taxId: emptyToNull(data.taxId),
      commissionRate: parseRate(data.commissionRate),
      status: data.status,
      notes: emptyToNull(data.notes),
    },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "referrer.updated",
    resource: "referrer",
    resourceId: referrerId,
    metadata: { name: data.name },
  });

  revalidatePath("/apporteurs");
  revalidatePath(`/apporteurs/${referrerId}`);
  redirect(`/apporteurs/${referrerId}`);
}

export async function deleteReferrer(referrerId: string) {
  const user = await requirePermission("apporteurs:supprimer");
  const existing = await prisma.referrer.findUnique({ where: { id: referrerId } });
  if (!existing) redirect("/apporteurs");

  await prisma.referrer.delete({ where: { id: referrerId } });
  await writeAuditLog({
    actorId: user.id,
    action: "referrer.deleted",
    resource: "referrer",
    resourceId: referrerId,
    metadata: { name: existing.name },
  });

  revalidatePath("/apporteurs");
  redirect("/apporteurs");
}
