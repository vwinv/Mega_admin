export const JOB_OFFER_KIND_LABELS = {
  JOB: "Poste",
  REFERRER: "Apporteur d’affaires",
} as const;

export const JOB_OFFER_STATUS_LABELS = {
  DRAFT: "Brouillon",
  PUBLISHED: "Publiée",
  CLOSED: "Clôturée",
} as const;

export type JobOfferKindKey = keyof typeof JOB_OFFER_KIND_LABELS;
export type JobOfferStatusKey = keyof typeof JOB_OFFER_STATUS_LABELS;

export function slugifyOfferTitle(title: string) {
  return title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "offre";
}

export const JOB_APPLICATION_STATUS_LABELS = {
  NEW: "Nouvelle",
  REVIEWING: "En étude",
  INTERVIEW: "Entretien",
  OFFER: "Offre",
  HIRED: "Embauché(e)",
  REJECTED: "Refusée",
  ARCHIVED: "Archivée",
} as const;

export type JobApplicationStatusKey =
  keyof typeof JOB_APPLICATION_STATUS_LABELS;

export function formatHrDate(value: Date | string | null | undefined) {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatHrDateTime(value: Date | string | null | undefined) {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
