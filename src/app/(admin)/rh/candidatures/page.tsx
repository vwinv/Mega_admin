import Link from "next/link";
import { Header } from "@/components/admin/header";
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

export default async function CandidaturesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  await requirePermission("rh:consulter");
  const params = await searchParams;
  const status = params.status?.toUpperCase();
  const q = params.q?.trim();

  const applications = await prisma.jobApplication.findMany({
    where: {
      ...(status && status in JOB_APPLICATION_STATUS_LABELS
        ? { status: status as JobApplicationStatusKey }
        : {}),
      ...(q
        ? {
            OR: [
              { fullName: { contains: q } },
              { email: { contains: q } },
              { position: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <>
      <Header
        title="Candidatures"
        subtitle="Pipeline recrutement — site carrières et sources externes."
      />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <RhNav current="/rh/candidatures" />

        <form className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="mb-1.5 block text-sm font-medium">Recherche</label>
            <input
              name="q"
              defaultValue={q || ""}
              placeholder="Nom, email, poste…"
              className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Statut</label>
            <select
              name="status"
              defaultValue={status || ""}
              className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            >
              <option value="">Tous</option>
              {Object.entries(JOB_APPLICATION_STATUS_LABELS).map(
                ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ),
              )}
            </select>
          </div>
          <button
            type="submit"
            className="rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-semibold hover:bg-[var(--surface-hover)]"
          >
            Filtrer
          </button>
        </form>

        <MegaCard as="section" tone={cardTone(0)}>
          {applications.length === 0 ? (
            <p className="mega-card-muted px-5 py-10 text-center text-sm">
              Aucune candidature pour ces critères.
            </p>
          ) : (
            <ul>
              {applications.map((app) => (
                <li
                  key={app.id}
                  className="mega-card-rule flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4 last:border-0"
                >
                  <div className="min-w-0">
                    <p className="font-semibold">{app.fullName}</p>
                    <p className="mega-card-muted text-sm">
                      {app.position} · {app.email}
                    </p>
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
