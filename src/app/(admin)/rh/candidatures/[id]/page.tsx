import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/admin/header";
import { ApplicationStatusForm } from "@/components/hr/application-status-form";
import { RhNav } from "@/components/hr/rh-nav";
import { MegaCard, cardTone } from "@/components/ui/mega-card";
import { requirePermission } from "@/lib/auth";
import {
  formatHrDateTime,
  JOB_APPLICATION_STATUS_LABELS,
  type JobApplicationStatusKey,
} from "@/lib/hr";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function CandidatureDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePermission("rh:consulter");
  const { id } = await params;

  const application = await prisma.jobApplication.findUnique({
    where: { id },
    include: {
      offer: { select: { id: true, title: true, kind: true, slug: true } },
      referrer: { select: { id: true, name: true, status: true } },
    },
  });
  if (!application) notFound();

  const canModify = user.permissions.includes("rh:modifier");
  const statusLabel =
    JOB_APPLICATION_STATUS_LABELS[
      application.status as JobApplicationStatusKey
    ];

  return (
    <>
      <Header
        title={application.fullName}
        subtitle={`${application.position} · ${statusLabel}`}
      />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <RhNav current="/rh/candidatures" />
          <Link
            href="/rh/candidatures"
            className="text-sm font-semibold text-[var(--accent)]"
          >
            ← Retour liste
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <MegaCard as="section" tone={cardTone(0)} className="p-6">
            <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
              Candidat
            </p>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Email">
                <a
                  href={`mailto:${application.email}`}
                  className="font-semibold text-[var(--accent)]"
                >
                  {application.email}
                </a>
              </Field>
              <Field label="Téléphone">
                {application.phone || "—"}
              </Field>
              <Field label="Poste visé">{application.position}</Field>
              {application.offer ? (
                <Field label="Offre">
                  <Link
                    href={`/rh/carrieres/${application.offer.id}`}
                    className="font-semibold text-[var(--accent)]"
                  >
                    {application.offer.title}
                  </Link>
                </Field>
              ) : null}
              {application.referrer ? (
                <Field label="Fiche apporteur">
                  <Link
                    href={`/apporteurs/${application.referrer.id}`}
                    className="font-semibold text-[var(--accent)]"
                  >
                    {application.referrer.name}
                  </Link>
                </Field>
              ) : null}
              <Field label="Source">{application.source || "—"}</Field>
              <Field label="Reçue le">
                {formatHrDateTime(application.createdAt)}
              </Field>
              <Field label="Statut">{statusLabel}</Field>
              {application.linkedinUrl ? (
                <Field label="LinkedIn">
                  <a
                    href={application.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-[var(--accent)]"
                  >
                    Profil
                  </a>
                </Field>
              ) : null}
              {application.cvUrl ? (
                <Field label="CV">
                  <a
                    href={application.cvUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-[var(--accent)]"
                  >
                    Ouvrir le CV
                  </a>
                </Field>
              ) : null}
            </dl>

            {application.message ? (
              <div className="mt-6">
                <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
                  Message / motivation
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">
                  {application.message}
                </p>
              </div>
            ) : null}
          </MegaCard>

          <MegaCard as="section" tone={cardTone(1)} className="h-fit p-6">
            <p className="mega-card-muted mb-4 text-xs font-semibold tracking-[0.18em] uppercase">
              Suivi RH
            </p>
            {canModify ? (
              <ApplicationStatusForm
                applicationId={application.id}
                status={application.status}
                notes={application.notes}
              />
            ) : (
              <p className="mega-card-muted text-sm">
                {application.notes || "Aucune note."}
              </p>
            )}
          </MegaCard>
        </div>
      </div>
    </>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="mega-card-muted text-xs font-semibold tracking-[0.14em] uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-medium">{children}</dd>
    </div>
  );
}
