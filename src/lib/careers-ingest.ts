import "server-only";

import { prisma } from "@/lib/prisma";

export async function ingestCareerApplication(opts: {
  offerId?: string | null;
  slug?: string | null;
  fullName: string;
  email: string;
  phone?: string | null;
  position?: string | null;
  message?: string | null;
  cvUrl?: string | null;
  linkedinUrl?: string | null;
  source?: string | null;
}) {
  const email = opts.email.toLowerCase();

  const offer =
    (opts.offerId
      ? await prisma.jobOffer.findUnique({ where: { id: opts.offerId } })
      : null) ||
    (opts.slug
      ? await prisma.jobOffer.findUnique({ where: { slug: opts.slug } })
      : null);

  if ((opts.offerId || opts.slug) && !offer) {
    return { error: "Offre introuvable.", status: 404 as const };
  }
  if (offer && offer.status !== "PUBLISHED") {
    return { error: "Cette offre n’accepte plus de candidatures.", status: 409 as const };
  }

  const position = offer?.title || opts.position?.trim();
  if (!position) {
    return { error: "Poste ou offre requis.", status: 400 as const };
  }

  const since = new Date(Date.now() - 1000 * 60 * 60 * 24);
  const duplicate = await prisma.jobApplication.findFirst({
    where: {
      email,
      ...(offer ? { offerId: offer.id } : { position }),
      createdAt: { gte: since },
    },
    select: { id: true, referrerId: true },
  });
  if (duplicate) {
    return {
      ok: true as const,
      duplicate: true,
      id: duplicate.id,
      referrerId: duplicate.referrerId,
      message: "Candidature déjà reçue.",
      status: 200 as const,
    };
  }

  let referrerId: string | null = null;
  if (offer?.kind === "REFERRER") {
    const existingReferrer = await prisma.referrer.findFirst({
      where: { email },
    });
    if (existingReferrer) {
      referrerId = existingReferrer.id;
    } else {
      const created = await prisma.referrer.create({
        data: {
          name: opts.fullName,
          email,
          phone: opts.phone?.trim() || null,
          status: "INACTIVE",
          notes: [
            "Candidature site mega-sn.com — à valider.",
            opts.message?.trim() || null,
          ]
            .filter(Boolean)
            .join("\n\n"),
        },
      });
      referrerId = created.id;
    }
  }

  const application = await prisma.jobApplication.create({
    data: {
      offerId: offer?.id || null,
      referrerId,
      fullName: opts.fullName,
      email,
      phone: opts.phone?.trim() || null,
      position,
      message: opts.message?.trim() || null,
      cvUrl: opts.cvUrl || null,
      linkedinUrl: opts.linkedinUrl || null,
      source: opts.source?.trim() || "mega-sn.com",
      status: "NEW",
    },
    select: { id: true, createdAt: true, referrerId: true },
  });

  return {
    ok: true as const,
    id: application.id,
    createdAt: application.createdAt.toISOString(),
    referrerId: application.referrerId,
    kind: offer?.kind || "JOB",
    status: 201 as const,
  };
}

export function serializePublicOffer(offer: {
  id: string;
  slug: string;
  title: string;
  kind: string;
  department: string | null;
  location: string | null;
  contractType: string | null;
  excerpt: string | null;
  description: string;
  requirements: string | null;
  publishedAt: Date | null;
}) {
  return {
    id: offer.id,
    slug: offer.slug,
    title: offer.title,
    kind: offer.kind,
    department: offer.department,
    location: offer.location,
    contractType: offer.contractType,
    excerpt: offer.excerpt,
    description: offer.description,
    requirements: offer.requirements,
    publishedAt: offer.publishedAt?.toISOString() || null,
  };
}
