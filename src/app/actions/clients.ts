"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { writeAuditLog } from "@/lib/audit";
import { requirePermission, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ClientSchema = z.object({
  name: z.string().trim().min(2, "Nom requis (min. 2 caractères)."),
  legalName: z.string().trim().optional(),
  type: z.enum(["COMPANY", "INDIVIDUAL"]),
  status: z.enum(["ACTIVE", "INACTIVE", "ARCHIVED"]),
  email: z.string().trim().email("Email invalide.").optional().or(z.literal("")),
  phone: z.string().trim().optional(),
  website: z.string().trim().optional(),
  taxId: z.string().trim().optional(),
  address: z.string().trim().optional(),
  city: z.string().trim().optional(),
  country: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  contactFirstName: z.string().trim().optional(),
  contactLastName: z.string().trim().optional(),
  contactEmail: z
    .string()
    .trim()
    .email("Email contact invalide.")
    .optional()
    .or(z.literal("")),
  contactPhone: z.string().trim().optional(),
  contactRole: z.string().trim().optional(),
});

export type ClientFormState =
  | {
      errors?: Record<string, string[] | undefined>;
      message?: string;
    }
  | undefined;

function emptyToNull(value?: string) {
  const v = value?.trim();
  return v ? v : null;
}

export async function createClient(
  _prev: ClientFormState,
  formData: FormData,
): Promise<ClientFormState> {
  const user = await requirePermission("clients:creer");

  const parsed = ClientSchema.safeParse({
    name: formData.get("name"),
    legalName: formData.get("legalName") || undefined,
    type: formData.get("type") || "COMPANY",
    status: formData.get("status") || "ACTIVE",
    email: formData.get("email") || "",
    phone: formData.get("phone") || undefined,
    website: formData.get("website") || undefined,
    taxId: formData.get("taxId") || undefined,
    address: formData.get("address") || undefined,
    city: formData.get("city") || undefined,
    country: formData.get("country") || "Sénégal",
    notes: formData.get("notes") || undefined,
    contactFirstName: formData.get("contactFirstName") || undefined,
    contactLastName: formData.get("contactLastName") || undefined,
    contactEmail: formData.get("contactEmail") || "",
    contactPhone: formData.get("contactPhone") || undefined,
    contactRole: formData.get("contactRole") || undefined,
  });

  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Vérifiez les champs du formulaire.",
    };
  }

  const data = parsed.data;
  const client = await prisma.client.create({
    data: {
      name: data.name,
      legalName: emptyToNull(data.legalName),
      type: data.type,
      status: data.status,
      email: emptyToNull(data.email),
      phone: emptyToNull(data.phone),
      website: emptyToNull(data.website),
      taxId: emptyToNull(data.taxId),
      address: emptyToNull(data.address),
      city: emptyToNull(data.city),
      country: emptyToNull(data.country) || "Sénégal",
      notes: emptyToNull(data.notes),
      contacts:
        data.contactFirstName && data.contactLastName
          ? {
              create: {
                firstName: data.contactFirstName,
                lastName: data.contactLastName,
                email: emptyToNull(data.contactEmail),
                phone: emptyToNull(data.contactPhone),
                role: emptyToNull(data.contactRole),
                isPrimary: true,
              },
            }
          : undefined,
    },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "client.created",
    resource: "client",
    resourceId: client.id,
    metadata: { name: client.name },
  });

  revalidatePath("/clients");
  redirect(`/clients/${client.id}`);
}

export async function updateClient(
  clientId: string,
  _prev: ClientFormState,
  formData: FormData,
): Promise<ClientFormState> {
  const user = await requirePermission("clients:modifier");

  const parsed = ClientSchema.omit({
    contactFirstName: true,
    contactLastName: true,
    contactEmail: true,
    contactPhone: true,
    contactRole: true,
  }).safeParse({
    name: formData.get("name"),
    legalName: formData.get("legalName") || undefined,
    type: formData.get("type") || "COMPANY",
    status: formData.get("status") || "ACTIVE",
    email: formData.get("email") || "",
    phone: formData.get("phone") || undefined,
    website: formData.get("website") || undefined,
    taxId: formData.get("taxId") || undefined,
    address: formData.get("address") || undefined,
    city: formData.get("city") || undefined,
    country: formData.get("country") || "Sénégal",
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Vérifiez les champs du formulaire.",
    };
  }

  const data = parsed.data;
  await prisma.client.update({
    where: { id: clientId },
    data: {
      name: data.name,
      legalName: emptyToNull(data.legalName),
      type: data.type,
      status: data.status,
      email: emptyToNull(data.email),
      phone: emptyToNull(data.phone),
      website: emptyToNull(data.website),
      taxId: emptyToNull(data.taxId),
      address: emptyToNull(data.address),
      city: emptyToNull(data.city),
      country: emptyToNull(data.country) || "Sénégal",
      notes: emptyToNull(data.notes),
    },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "client.updated",
    resource: "client",
    resourceId: clientId,
    metadata: { name: data.name },
  });

  revalidatePath("/clients");
  revalidatePath(`/clients/${clientId}`);
  redirect(`/clients/${clientId}`);
}

export async function deleteClient(clientId: string) {
  const user = await requirePermission("clients:supprimer");
  const existing = await prisma.client.findUnique({ where: { id: clientId } });
  if (!existing) {
    redirect("/clients");
  }

  await prisma.client.delete({ where: { id: clientId } });
  await writeAuditLog({
    actorId: user.id,
    action: "client.deleted",
    resource: "client",
    resourceId: clientId,
    metadata: { name: existing.name },
  });

  revalidatePath("/clients");
  redirect("/clients");
}

export async function addClientContact(clientId: string, formData: FormData) {
  await requirePermission("clients:modifier");
  await requireUser();

  const firstName = String(formData.get("firstName") || "").trim();
  const lastName = String(formData.get("lastName") || "").trim();
  if (!firstName || !lastName) {
    redirect(`/clients/${clientId}`);
  }

  await prisma.clientContact.create({
    data: {
      clientId,
      firstName,
      lastName,
      email: emptyToNull(String(formData.get("email") || "")),
      phone: emptyToNull(String(formData.get("phone") || "")),
      role: emptyToNull(String(formData.get("role") || "")),
      isPrimary: formData.get("isPrimary") === "on",
    },
  });

  revalidatePath(`/clients/${clientId}`);
  redirect(`/clients/${clientId}`);
}
