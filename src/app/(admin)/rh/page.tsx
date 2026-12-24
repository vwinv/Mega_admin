import Link from "next/link";
import { Header } from "@/components/admin/header";
import { RhNav } from "@/components/hr/rh-nav";
import {
  MegaCard,
  cardTone,
  type MegaCardTone,
} from "@/components/ui/mega-card";
import { requirePermission } from "@/lib/auth";
import {
  formatHrDateTime,
  JOB_APPLICATION_STATUS_LABELS,
  type JobApplicationStatusKey,
} from "@/lib/hr";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function RhPage() {
  await requirePermission("rh:consulter");

  const [total, newest, reviewing, interview, recent] = await Promise.all([
    prisma.jobApplication.count(),
    prisma.jobApplication.count({ where: { status: "NEW" } }),
    prisma.jobApplication.count({ where: { status: "REVIEWING" } }),
    prisma.jobApplication.count({ where: { status: "INTERVIEW" } }),
    prisma.jobApplication.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <>
      <Header
        title="RH"
        subtitle="Recrutement — candidatures reçues depuis le site et suivi interne."
      />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <RhNav current="/rh" />
          <Link
            href="/rh/carrieres"
            className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-center text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
          >
            Gérer les carrières
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Total" value={String(total)} tone={cardTone(0)} />
          <Stat label="Nouvelles" value={String(newest)} tone={cardTone(1)} />
          <Stat
            label="En étude"
            value={String(reviewing)}
            tone={cardTone(2)}
          />
          <Stat
            label="Entretiens"
            value={String(interview)}
            tone={cardTone(3)}
          />
        </div>

        <MegaCard as="section" tone={cardTone(0)}>
          <div className="mega-card-rule flex items-center justify-between border-b px-5 py-4">
            <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
              Dernières candidatures
            </p>
            <Link
              href="/rh/candidatures"
              className="text-sm font-semibold text-[var(--accent)]"
            >
              Tout voir
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="mega-card-muted px-5 py-8 text-sm">
              Aucune candidature. Le site peut poster sur{" "}
              <code className="text-xs">/api/public/careers/applications</code>.
            </p>
          ) : (
            <ul>
              {recent.map((app) => (
                <li
                  key={app.id}
                  className="mega-card-rule flex items-center justify-between gap-3 border-b px-5 py-4 last:border-0"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{app.fullName}</p>
                    <p className="mega-card-muted text-sm">{app.position}</p>
                    <p className="mega-card-muted text-xs">
                      {
                        JOB_APPLICATION_STATUS_LABELS[
                          app.status as JobApplicationStatusKey
                        ]
                      }{" "}
                      · {formatHrDateTime(app.createdAt)}
                      {app.source ? ` · ${app.source}` : ""}
                    </p>
                  </div>
                  <Link
                    href={`/rh/candidatures/${app.id}`}
                    className="shrink-0 rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--surface-hover)]"
                  >
                    Voir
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

function Stat({
  label,
  value,
  tone = "white",
}: {
  label: string;
  value: string;
  tone?: MegaCardTone;
}) {
  return (
    <MegaCard tone={tone} className="p-5">
      <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
        {label}
      </p>
      <p className="mt-2 text-2xl font-extrabold tracking-tight">{value}</p>
    </MegaCard>
  );
}
