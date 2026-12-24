import Link from "next/link";
import { notFound } from "next/navigation";
import {
  addProjectMember,
  addProjectMilestone,
  addProjectTask,
  deleteProject,
  toggleProjectMilestone,
  updateProject,
  updateProjectTaskStatus,
} from "@/app/actions/projects";
import { Header } from "@/components/admin/header";
import { ProjectForm } from "@/components/projects/project-form";
import { MegaCard, cardTone } from "@/components/ui/mega-card";
import { requirePermission } from "@/lib/auth";
import { formatMoney } from "@/lib/money";
import {
  formatProjectDate,
  MILESTONE_STATUS_LABELS,
  PROJECT_STATUS_LABELS,
  TASK_STATUS_LABELS,
  type MilestoneStatusKey,
  type ProjectStatusKey,
  type TaskStatusKey,
} from "@/lib/projects";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function ProjetDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePermission("projets:consulter");
  const { id } = await params;

  const [project, clients, contracts, users] = await Promise.all([
    prisma.project.findUnique({
      where: { id },
      include: {
        client: { select: { id: true, name: true } },
        contract: { select: { id: true, reference: true } },
        manager: { select: { firstName: true, lastName: true } },
        members: {
          include: {
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        tasks: {
          orderBy: [{ status: "asc" }, { position: "asc" }],
          include: {
            assignee: { select: { firstName: true, lastName: true } },
          },
        },
        milestones: { orderBy: { position: "asc" } },
      },
    }),
    prisma.client.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.contract.findMany({
      orderBy: { updatedAt: "desc" },
      take: 80,
      select: { id: true, reference: true, title: true },
    }),
    prisma.user.findMany({
      where: { status: "ACTIVE", type: "HUMAN" },
      orderBy: { lastName: "asc" },
      select: { id: true, firstName: true, lastName: true },
    }),
  ]);
  if (!project) notFound();

  const canEdit = user.permissions.includes("projets:modifier");
  const canDelete = user.permissions.includes("projets:supprimer");
  const userOptions = users.map((u) => ({
    id: u.id,
    name: `${u.firstName} ${u.lastName}`,
  }));

  return (
    <>
      <Header
        title={project.name}
        subtitle={`${project.reference} · ${PROJECT_STATUS_LABELS[project.status as ProjectStatusKey]}`}
      />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <div className="flex flex-wrap gap-2">
          <Link
            href="/projets"
            className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium hover:bg-[var(--surface-hover)]"
          >
            ← Retour
          </Link>
          {project.client ? (
            <Link
              href={`/clients/${project.client.id}`}
              className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold hover:bg-[var(--surface-hover)]"
            >
              {project.client.name}
            </Link>
          ) : null}
          {project.contract ? (
            <Link
              href={`/contrats/${project.contract.id}`}
              className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold hover:bg-[var(--surface-hover)]"
            >
              {project.contract.reference}
            </Link>
          ) : null}
          {canDelete ? (
            <form action={deleteProject.bind(null, project.id)}>
              <button
                type="submit"
                className="rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                Supprimer
              </button>
            </form>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <MegaCard className="p-5">
            <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
              Budget
            </p>
            <p className="mt-2 text-xl font-extrabold">
              {project.budget != null ? formatMoney(project.budget) : "—"}
            </p>
          </MegaCard>
          <MegaCard className="p-5">
            <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
              Planning
            </p>
            <p className="mt-2 text-sm font-semibold">
              {formatProjectDate(project.startDate)} →{" "}
              {formatProjectDate(project.endDate)}
            </p>
          </MegaCard>
          <MegaCard className="p-5">
            <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
              Avancement
            </p>
            <p className="mt-2 text-xl font-extrabold">
              {project.tasks.length === 0
                ? "—"
                : `${Math.round(
                    (project.tasks.filter((t) => t.status === "DONE").length /
                      project.tasks.length) *
                      100,
                  )} %`}
            </p>
          </MegaCard>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <MegaCard as="section" tone={cardTone(0)}>
            <div className="mega-card-rule border-b px-5 py-4">
              <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
                Tâches
              </p>
            </div>
            <ul>
              {project.tasks.map((task) => (
                <li
                  key={task.id}
                  className="mega-card-rule flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3 last:border-0"
                >
                  <div>
                    <p className="font-semibold">{task.title}</p>
                    <p className="mega-card-muted text-xs">
                      {TASK_STATUS_LABELS[task.status as TaskStatusKey]}
                      {task.assignee
                        ? ` · ${task.assignee.firstName} ${task.assignee.lastName}`
                        : ""}
                      {task.dueDate
                        ? ` · ${formatProjectDate(task.dueDate)}`
                        : ""}
                    </p>
                  </div>
                  {canEdit ? (
                    <form action={updateProjectTaskStatus.bind(null, task.id)}>
                      <select
                        name="status"
                        defaultValue={task.status}
                        className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs"
                      >
                        {Object.entries(TASK_STATUS_LABELS).map(
                          ([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ),
                        )}
                      </select>
                      <button
                        type="submit"
                        className="ml-2 text-xs font-semibold text-[var(--accent)]"
                      >
                        OK
                      </button>
                    </form>
                  ) : null}
                </li>
              ))}
            </ul>
            {canEdit ? (
              <form
                action={addProjectTask.bind(null, project.id)}
                className="space-y-2 border-t border-[var(--border)] px-5 py-4"
              >
                <input
                  name="title"
                  required
                  placeholder="Nouvelle tâche"
                  className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2 text-sm outline-none focus:border-[var(--accent)]"
                />
                <div className="flex flex-wrap gap-2">
                  <select
                    name="assigneeId"
                    className="rounded-full border border-[var(--border)] px-3 py-2 text-sm"
                  >
                    <option value="">Assigner…</option>
                    {userOptions.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    name="dueDate"
                    className="rounded-full border border-[var(--border)] px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[var(--panel)] px-4 py-2 text-sm font-semibold text-white"
                  >
                    Ajouter
                  </button>
                </div>
              </form>
            ) : null}
          </MegaCard>

          <div className="space-y-6">
            <MegaCard as="section" tone={cardTone(1)}>
              <div className="mega-card-rule border-b px-5 py-4">
                <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
                  Jalons
                </p>
              </div>
              <ul>
                {project.milestones.map((m) => (
                  <li
                    key={m.id}
                    className="mega-card-rule flex items-center justify-between gap-3 border-b px-5 py-3 last:border-0"
                  >
                    <div>
                      <p className="font-semibold">{m.title}</p>
                      <p className="mega-card-muted text-xs">
                        {
                          MILESTONE_STATUS_LABELS[
                            m.status as MilestoneStatusKey
                          ]
                        }{" "}
                        · {formatProjectDate(m.dueDate)}
                      </p>
                    </div>
                    {canEdit ? (
                      <form action={toggleProjectMilestone.bind(null, m.id)}>
                        <button
                          type="submit"
                          className="text-xs font-semibold text-[var(--accent)]"
                        >
                          {m.status === "DONE" ? "Rouvrir" : "Atteint"}
                        </button>
                      </form>
                    ) : null}
                  </li>
                ))}
              </ul>
              {canEdit ? (
                <form
                  action={addProjectMilestone.bind(null, project.id)}
                  className="flex flex-wrap gap-2 border-t border-[var(--border)] px-5 py-4"
                >
                  <input
                    name="title"
                    required
                    placeholder="Nouveau jalon"
                    className="min-w-[160px] flex-1 rounded-full border border-[var(--border)] px-4 py-2 text-sm"
                  />
                  <input
                    type="date"
                    name="dueDate"
                    className="rounded-full border border-[var(--border)] px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[var(--panel)] px-4 py-2 text-sm font-semibold text-white"
                  >
                    Ajouter
                  </button>
                </form>
              ) : null}
            </MegaCard>

            <MegaCard as="section" tone={cardTone(0)}>
              <div className="mega-card-rule border-b px-5 py-4">
                <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
                  Équipe
                </p>
              </div>
              <ul>
                {project.members.map((member) => (
                  <li
                    key={member.id}
                    className="mega-card-rule border-b px-5 py-3 last:border-0"
                  >
                    <p className="font-semibold">
                      {member.user.firstName} {member.user.lastName}
                    </p>
                    <p className="mega-card-muted text-xs">{member.role}</p>
                  </li>
                ))}
              </ul>
              {canEdit ? (
                <form
                  action={addProjectMember.bind(null, project.id)}
                  className="flex flex-wrap gap-2 border-t border-[var(--border)] px-5 py-4"
                >
                  <select
                    name="userId"
                    required
                    className="rounded-full border border-[var(--border)] px-3 py-2 text-sm"
                  >
                    <option value="">Collaborateur…</option>
                    {userOptions.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                  <input
                    name="role"
                    placeholder="Rôle"
                    className="rounded-full border border-[var(--border)] px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[var(--panel)] px-4 py-2 text-sm font-semibold text-white"
                  >
                    Ajouter
                  </button>
                </form>
              ) : null}
            </MegaCard>
          </div>
        </div>

        {canEdit ? (
          <MegaCard as="section" tone={cardTone(0)} className="p-6">
            <p className="mega-card-muted mb-4 text-xs font-semibold tracking-[0.18em] uppercase">
              Fiche projet
            </p>
            <ProjectForm
              action={updateProject.bind(null, project.id)}
              submitLabel="Enregistrer"
              clients={clients}
              contracts={contracts.map((c) => ({
                id: c.id,
                name: `${c.reference} — ${c.title}`,
              }))}
              users={userOptions}
              initial={project}
            />
          </MegaCard>
        ) : null}
      </div>
    </>
  );
}
