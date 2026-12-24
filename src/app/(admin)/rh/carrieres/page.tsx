import Link from "next/link";
import { Header } from "@/components/admin/header";
import { RhNav } from "@/components/hr/rh-nav";
import { MegaCard, cardTone } from "@/components/ui/mega-card";
import { requirePermission } from "@/lib/auth";
import {
  JOB_OFFER_KIND_LABELS,
  JOB_OFFER_STATUS_LABELS,
  type JobOfferKindKey,
  type JobOfferStatusKey,
} from "@/lib/hr";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function CarrieresPage() {
  const user = await requirePermission("rh:consulter");
  const offers = await prisma.jobOffer.findMany({
    orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
    include: { _count: { select: { applications: true } } },
  });
  const canEdit = user.permissions.includes("rh:modifier");

  return (
    <>
      <Header
        title="Carrières"
        subtitle="Offres publiées vers mega-sn.com — postes et apporteurs d’affaires."
      />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <RhNav current="/rh/carrieres" />
          {canEdit ? (
            <Link
              href="/rh/carrieres/nouvelle"
              className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-center text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              Nouvelle offre
            </Link>
          ) : null}
        </div>

        <MegaCard as="section" tone={cardTone(0)}>
          {offers.length === 0 ? (
            <p className="mega-card-muted px-5 py-10 text-center text-sm">
              Aucune offre. Créez-en une pour l’exposer sur le site.
            </p>
          ) : (
            <ul>
              {offers.map((offer) => (
                <li
                  key={offer.id}
                  className="mega-card-rule flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4 last:border-0"
                >
                  <div className="min-w-0">
                    <p className="font-semibold">{offer.title}</p>
                    <p className="mega-card-muted text-sm">
                      {JOB_OFFER_KIND_LABELS[offer.kind as JobOfferKindKey]} ·{" "}
                      {JOB_OFFER_STATUS_LABELS[offer.status as JobOfferStatusKey]}{" "}
                      · {offer._count.applications} candidature
                      {offer._count.applications > 1 ? "s" : ""}
                    </p>
                    <p className="mega-card-muted text-xs">/{offer.slug}</p>
                  </div>
                  <Link
                    href={`/rh/carrieres/${offer.id}`}
                    className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--surface-hover)]"
                  >
                    Ouvrir
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </MegaCard>
      </div>
    </>
  );
}
