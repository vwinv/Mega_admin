"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { writeAuditLog } from "@/lib/audit";
import { requirePermission } from "@/lib/auth";
import { slugifyOfferTitle } from "@/lib/hr";
import { prisma } from "@/lib/prisma";

export type CareerFormState =
  | { errors?: Record<string, string[] | undefined>; message?: string }
  | undefined;

function emptyToNull(value?: string) {
  const v = value?.trim();
  return v ? v : null;
}

const OfferSchema = z.object({
  title: z.string().trim().min(3, "Titre requis."),
  slug: z.string().trim().optional(),
  kind: z.enum(["JOB", "REFERRER"]),
  status: z.enum(["DRAFT", "PUBLISHED", "CLOSED"]),
  department: z.string().optional(),
  location: z.string().optional(),
  contractType: z.string().optional(),
  excerpt: z.string().optional(),
  description: z.string().trim().min(10, "Description trop courte."),
  requirements: z.string().optional(),
});

function parseOffer(formData: FormData) {
  return OfferSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug") || undefined,
    kind: formData.get("kind") || "JOB",
    status: formData.get("status") || "DRAFT",
    department: formData.get("department") || undefined,
    location: formData.get("location") || undefined,
    contractType: formData.get("contractType") || undefined,
    excerpt: formData.get("excerpt") || undefined,
    description: formData.get("description"),
    requirements: formData.get("requirements") || undefined,
  });
}

async function uniqueSlug(base: string, excludeId?: string) {
  let slug = slugifyOfferTitle(base);
  let n = 2;
  while (true) {
    const existing = await prisma.jobOffer.findUnique({ where: { slug } });
    if (!existing || existing.id === excludeId) return slug;
    slug = `${slugifyOfferTitle(base)}-${n}`;
    n += 1;
  }
}

export async function createJobOffer(
  _prev: CareerFormState,
  formData: FormData,
): Promise<CareerFormState> {
  const user = await requirePermission("rh:modifier");
  const parsed = parseOffer(formData);
  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Vérifiez l’offre.",
    };
  }

  const data = parsed.data;
  const slug = await uniqueSlug(data.slug || data.title);
  const published = data.status === "PUBLISHED";

  const offer = await prisma.jobOffer.create({
    data: {
      title: data.title,
      slug,
      kind: data.kind,
      status: data.status,
      department: emptyToNull(data.department),
      location: emptyToNull(data.location),
      contractType: emptyToNull(data.contractType),
      excerpt: emptyToNull(data.excerpt),
      description: data.description,
      requirements: emptyToNull(data.requirements),
      publishedAt: published ? new Date() : null,
    },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "job_offer.created",
    resource: "job_offer",
    resourceId: offer.id,
    metadata: { slug: offer.slug, kind: offer.kind },
  });

  revalidatePath("/rh");
  revalidatePath("/rh/carrieres");
  redirect(`/rh/carrieres/${offer.id}`);
}

export async function updateJobOffer(
  offerId: string,
  _prev: CareerFormState,
  formData: FormData,
): Promise<CareerFormState> {
  const user = await requirePermission("rh:modifier");
  const existing = await prisma.jobOffer.findUnique({ where: { id: offerId } });
  if (!existing) redirect("/rh/carrieres");

  const parsed = parseOffer(formData);
  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Vérifiez l’offre.",
    };
  }

  const data = parsed.data;
  const slug = await uniqueSlug(data.slug || data.title, offerId);
  const publishedAt =
    data.status === "PUBLISHED"
      ? existing.publishedAt || new Date()
      : existing.publishedAt;

  await prisma.jobOffer.update({
    where: { id: offerId },
    data: {
      title: data.title,
      slug,
      kind: data.kind,
      status: data.status,
      department: emptyToNull(data.department),
      location: emptyToNull(data.location),
      contractType: emptyToNull(data.contractType),
      excerpt: emptyToNull(data.excerpt),
      description: data.description,
      requirements: emptyToNull(data.requirements),
      publishedAt,
    },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "job_offer.updated",
    resource: "job_offer",
    resourceId: offerId,
    metadata: { slug, status: data.status },
  });

  revalidatePath("/rh");
  revalidatePath("/rh/carrieres");
  revalidatePath(`/rh/carrieres/${offerId}`);
  redirect(`/rh/carrieres/${offerId}`);
}
