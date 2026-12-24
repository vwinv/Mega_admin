export const PROJECT_STATUS_LABELS = {
  DRAFT: "Brouillon",
  ACTIVE: "En cours",
  ON_HOLD: "En pause",
  DONE: "Terminé",
  CANCELLED: "Annulé",
} as const;

export const TASK_STATUS_LABELS = {
  TODO: "À faire",
  IN_PROGRESS: "En cours",
  DONE: "Terminé",
} as const;

export const MILESTONE_STATUS_LABELS = {
  PENDING: "À venir",
  DONE: "Atteint",
} as const;

export type ProjectStatusKey = keyof typeof PROJECT_STATUS_LABELS;
export type TaskStatusKey = keyof typeof TASK_STATUS_LABELS;
export type MilestoneStatusKey = keyof typeof MILESTONE_STATUS_LABELS;

export function formatProjectDate(value: Date | string | null | undefined) {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function buildProjectReference(
  seq: number,
  year = new Date().getFullYear(),
) {
  return `PRJ-${year}-${String(seq).padStart(4, "0")}`;
}

export function toDateInput(value?: Date | string | null) {
  if (!value) return "";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}
