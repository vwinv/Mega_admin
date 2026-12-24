import Link from "next/link";
import { Header } from "@/components/admin/header";
import { MegaCard, cardTone } from "@/components/ui/mega-card";
import { requirePermission } from "@/lib/auth";
import {
  formatProjectDate,
  PROJECT_STATUS_LABELS,
  type ProjectStatusKey,
} from "@/lib/projects";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function ProjetsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const user = await requirePermission("projets:consulter");
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const status = params.status || "";

  const projects = await prisma.project.findMany({
    where: {
      AND: [
        q
          ? {
              OR: [
                { name: { contains: q } },
                { reference: { contains: q } },
                { client: { name: { contains: q } } },
              ],
            }
          : {},
        status && status in PROJECT_STATUS_LABELS
          ? { status: status as ProjectStatusKey }
          : {},
      ],
    },
    include: {
      client: { select: { name: true } },
      manager: { select: { firstName: true, lastName: true } },
      _count: { select: { tasks: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  const canCreate = user.permissions.includes("projets:creer");

  return (
    <>
      <Header
        title="Projets"
        subtitle="Missions, tâches et jalons liés aux clients et contrats."
      />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <form className="flex flex-1 flex-col gap-3 sm:flex-row">
            <input
              name="q"
              defaultValue={q}
              placeholder="Rechercher un projet…"
              className="w-full max-w-md rounded-full border border-[var(--border)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
            <select
              name="status"
              defaultValue={status}
              className="rounded-full border border-[var(--border)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            >
              <option value="">Tous les statuts</option>
              {Object.entries(PROJECT_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-semibold hover:bg-[var(--surface-hover)]"
            >
              Filtrer
            </button>
          </form>
          {canCreate ? (
            <Link
              href="/projets/nouveau"
              className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-center text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              Nouveau projet
            </Link>
          ) : null}
        </div>

        <MegaCard as="section" tone={cardTone(0)}>
          {projects.length === 0 ? (
            <p className="mega-card-muted px-5 py-10 text-center text-sm">
              Aucun projet.
            </p>
          ) : (
            <ul>
              {projects.map((project) => (
                <li
                  key={project.id}
                  className="mega-card-rule flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4 last:border-0"
                >
                  <div>
                    <p className="font-semibold">
                      {project.reference} · {project.name}
                    </p>
                    <p className="mega-card-muted text-sm">
                      {project.client?.name || "Sans client"} ·{" "}
                      {PROJECT_STATUS_LABELS[project.status as ProjectStatusKey]}{" "}
                      · {project._count.tasks} tâche
                      {project._count.tasks > 1 ? "s" : ""}
                    </p>
                    <p className="mega-card-muted text-xs">
                      {project.manager
                        ? `${project.manager.firstName} ${project.manager.lastName}`
                        : "Sans chef de projet"}{" "}
                      · {formatProjectDate(project.startDate)} →{" "}
                      {formatProjectDate(project.endDate)}
                    </p>
                  </div>
                  <Link
                    href={`/projets/${project.id}`}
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
