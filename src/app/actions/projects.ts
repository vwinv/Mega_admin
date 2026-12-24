"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { writeAuditLog } from "@/lib/audit";
import { requirePermission } from "@/lib/auth";
import { buildProjectReference } from "@/lib/projects";
import { prisma } from "@/lib/prisma";

export type ProjectFormState =
  | { errors?: Record<string, string[] | undefined>; message?: string }
  | undefined;

function emptyToNull(value?: string) {
  const v = value?.trim();
  return v ? v : null;
}

function parseDate(value?: string) {
  if (!value?.trim()) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

async function nextProjectReference() {
  const year = new Date().getFullYear();
  const prefix = `PRJ-${year}-`;
  const last = await prisma.project.findFirst({
    where: { reference: { startsWith: prefix } },
    orderBy: { reference: "desc" },
    select: { reference: true },
  });
  const seq = last ? Number(last.reference.slice(prefix.length)) + 1 : 1;
  return buildProjectReference(Number.isFinite(seq) ? seq : 1, year);
}

const ProjectSchema = z.object({
  name: z.string().trim().min(3, "Nom requis."),
  description: z.string().optional(),
  status: z.enum(["DRAFT", "ACTIVE", "ON_HOLD", "DONE", "CANCELLED"]),
  clientId: z.string().optional(),
  contractId: z.string().optional(),
  managerId: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  budget: z.string().optional(),
});

function parseProject(formData: FormData) {
  return ProjectSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
    status: formData.get("status") || "DRAFT",
    clientId: formData.get("clientId") || undefined,
    contractId: formData.get("contractId") || undefined,
    managerId: formData.get("managerId") || undefined,
    startDate: formData.get("startDate") || undefined,
    endDate: formData.get("endDate") || undefined,
    budget: formData.get("budget") || undefined,
  });
}

function parseBudget(value?: string) {
  if (!value?.trim()) return null;
  const n = Number(String(value).replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

export async function createProject(
  _prev: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const user = await requirePermission("projets:creer");
  const parsed = parseProject(formData);
  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Vérifiez le projet.",
    };
  }
  const data = parsed.data;
  const project = await prisma.project.create({
    data: {
      reference: await nextProjectReference(),
      name: data.name,
      description: emptyToNull(data.description),
      status: data.status,
      clientId: emptyToNull(data.clientId),
      contractId: emptyToNull(data.contractId),
      managerId: emptyToNull(data.managerId) || user.id,
      startDate: parseDate(data.startDate),
      endDate: parseDate(data.endDate),
      budget: parseBudget(data.budget),
    },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "project.created",
    resource: "project",
    resourceId: project.id,
    metadata: { reference: project.reference },
  });

  revalidatePath("/projets");
  redirect(`/projets/${project.id}`);
}

export async function createProjectFromContract(contractId: string) {
  const user = await requirePermission("projets:creer");
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    include: { client: { select: { id: true, name: true } } },
  });
  if (!contract) redirect("/contrats");

  const existing = await prisma.project.findFirst({
    where: { contractId },
  });
  if (existing) redirect(`/projets/${existing.id}`);

  const project = await prisma.project.create({
    data: {
      reference: await nextProjectReference(),
      name: contract.title,
      description: contract.objectDescription,
      status: contract.status === "SIGNED" ? "ACTIVE" : "DRAFT",
      clientId: contract.clientId,
      contractId: contract.id,
      managerId: user.id,
      startDate: contract.startDate,
      endDate: contract.endDate,
      budget: contract.amount,
    },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "project.created_from_contract",
    resource: "project",
    resourceId: project.id,
    metadata: { contractId, reference: project.reference },
  });

  revalidatePath("/projets");
  revalidatePath(`/contrats/${contractId}`);
  redirect(`/projets/${project.id}`);
}

export async function updateProject(
  projectId: string,
  _prev: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const user = await requirePermission("projets:modifier");
  const parsed = parseProject(formData);
  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Vérifiez le projet.",
    };
  }
  const data = parsed.data;
  await prisma.project.update({
    where: { id: projectId },
    data: {
      name: data.name,
      description: emptyToNull(data.description),
      status: data.status,
      clientId: emptyToNull(data.clientId),
      contractId: emptyToNull(data.contractId),
      managerId: emptyToNull(data.managerId),
      startDate: parseDate(data.startDate),
      endDate: parseDate(data.endDate),
      budget: parseBudget(data.budget),
    },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "project.updated",
    resource: "project",
    resourceId: projectId,
    metadata: { status: data.status },
  });

  revalidatePath("/projets");
  revalidatePath(`/projets/${projectId}`);
  redirect(`/projets/${projectId}`);
}

export async function deleteProject(projectId: string) {
  const user = await requirePermission("projets:supprimer");
  const existing = await prisma.project.findUnique({ where: { id: projectId } });
  if (!existing) redirect("/projets");
  await prisma.project.delete({ where: { id: projectId } });
  await writeAuditLog({
    actorId: user.id,
    action: "project.deleted",
    resource: "project",
    resourceId: projectId,
    metadata: { reference: existing.reference },
  });
  revalidatePath("/projets");
  redirect("/projets");
}

export async function addProjectTask(projectId: string, formData: FormData) {
  await requirePermission("projets:modifier");
  const title = String(formData.get("title") || "").trim();
  if (title.length < 2) redirect(`/projets/${projectId}`);
  const count = await prisma.projectTask.count({ where: { projectId } });
  await prisma.projectTask.create({
    data: {
      projectId,
      title,
      assigneeId: emptyToNull(String(formData.get("assigneeId") || "")),
      dueDate: parseDate(String(formData.get("dueDate") || "")),
      position: count,
    },
  });
  revalidatePath(`/projets/${projectId}`);
  redirect(`/projets/${projectId}`);
}

export async function updateProjectTaskStatus(
  taskId: string,
  formData: FormData,
) {
  await requirePermission("projets:modifier");
  const status = String(formData.get("status") || "TODO") as
    | "TODO"
    | "IN_PROGRESS"
    | "DONE";
  const task = await prisma.projectTask.update({
    where: { id: taskId },
    data: { status },
  });
  revalidatePath(`/projets/${task.projectId}`);
  redirect(`/projets/${task.projectId}`);
}

export async function addProjectMilestone(
  projectId: string,
  formData: FormData,
) {
  await requirePermission("projets:modifier");
  const title = String(formData.get("title") || "").trim();
  if (title.length < 2) redirect(`/projets/${projectId}`);
  const count = await prisma.projectMilestone.count({ where: { projectId } });
  await prisma.projectMilestone.create({
    data: {
      projectId,
      title,
      dueDate: parseDate(String(formData.get("dueDate") || "")),
      position: count,
    },
  });
  revalidatePath(`/projets/${projectId}`);
  redirect(`/projets/${projectId}`);
}

export async function toggleProjectMilestone(milestoneId: string) {
  await requirePermission("projets:modifier");
  const current = await prisma.projectMilestone.findUnique({
    where: { id: milestoneId },
  });
  if (!current) redirect("/projets");
  await prisma.projectMilestone.update({
    where: { id: milestoneId },
    data: { status: current.status === "DONE" ? "PENDING" : "DONE" },
  });
  revalidatePath(`/projets/${current.projectId}`);
  redirect(`/projets/${current.projectId}`);
}

export async function addProjectMember(projectId: string, formData: FormData) {
  await requirePermission("projets:modifier");
  const userId = String(formData.get("userId") || "");
  if (!userId) redirect(`/projets/${projectId}`);
  try {
    await prisma.projectMember.create({
      data: {
        projectId,
        userId,
        role: String(formData.get("role") || "Membre").trim() || "Membre",
      },
    });
  } catch {
    // déjà membre
  }
  revalidatePath(`/projets/${projectId}`);
  redirect(`/projets/${projectId}`);
}
