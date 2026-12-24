import Link from "next/link";
import { notFound } from "next/navigation";
import { updateJobOffer } from "@/app/actions/careers";
import { Header } from "@/components/admin/header";
import { JobOfferForm } from "@/components/hr/job-offer-form";
import { RhNav } from "@/components/hr/rh-nav";
import { MegaCard, cardTone } from "@/components/ui/mega-card";
import { requirePermission } from "@/lib/auth";
import {
  formatHrDateTime,
  JOB_APPLICATION_STATUS_LABELS,
  JOB_OFFER_KIND_LABELS,
  JOB_OFFER_STATUS_LABELS,
  type JobApplicationStatusKey,
  type JobOfferKindKey,
  type JobOfferStatusKey,
} from "@/lib/hr";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function OffreDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePermission("rh:consulter");
  const { id } = await params;
  const offer = await prisma.jobOffer.findUnique({
    where: { id },
    include: {
      applications: { orderBy: { createdAt: "desc" }, take: 20 },
    },
  });
  if (!offer) notFound();

  const canEdit = user.permissions.includes("rh:modifier");
  const action = updateJobOffer.bind(null, offer.id);

  return (
    <>
      <Header
        title={offer.title}
        subtitle={`${JOB_OFFER_KIND_LABELS[offer.kind as JobOfferKindKey]} · ${JOB_OFFER_STATUS_LABELS[offer.status as JobOfferStatusKey]}`}
      />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <RhNav current="/rh/carrieres" />
          <Link
            href="/rh/carrieres"
            className="text-sm font-semibold text-[var(--accent)]"
          >
            ← Retour
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.3fr_0.9fr]">
          <MegaCard as="section" tone={cardTone(0)} className="p-6">
            {canEdit ? (
              <JobOfferForm
                action={action}
                submitLabel="Enregistrer"
                initial={offer}
              />
            ) : (
              <div className="space-y-3 text-sm">
                <p className="whitespace-pre-wrap">{offer.description}</p>
                {offer.requirements ? (
                  <p className="whitespace-pre-wrap mega-card-muted">
                    {offer.requirements}
                  </p>
                ) : null}
              </div>
            )}
          </MegaCard>

          <MegaCard as="section" tone={cardTone(1)}>
            <div className="mega-card-rule border-b px-5 py-4">
              <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
                Candidatures
              </p>
            </div>
            {offer.applications.length === 0 ? (
              <p className="mega-card-muted px-5 py-8 text-sm">
                Aucune candidature pour cette offre.
              </p>
            ) : (
              <ul>
                {offer.applications.map((app) => (
                  <li
                    key={app.id}
                    className="mega-card-rule flex items-center justify-between gap-3 border-b px-5 py-3 last:border-0"
                  >
                    <div>
                      <p className="font-semibold">{app.fullName}</p>
                      <p className="mega-card-muted text-xs">
                        {
                          JOB_APPLICATION_STATUS_LABELS[
                            app.status as JobApplicationStatusKey
                          ]
                        }{" "}
                        · {formatHrDateTime(app.createdAt)}
                      </p>
                    </div>
                    <Link
                      href={`/rh/candidatures/${app.id}`}
                      className="text-xs font-semibold text-[var(--accent)]"
                    >
                      Voir
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </MegaCard>
        </div>
      </div>
    </>
  );
}
