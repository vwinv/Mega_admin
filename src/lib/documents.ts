export const GED_CATEGORY_LABELS = {
  CONTRACT: "Contrats",
  QUOTE: "Devis",
  INVOICE: "Factures",
  HR: "RH",
  LEGAL: "Juridique",
  FINANCE: "Finance",
  OTHER: "Autres",
} as const;

export const GED_STATUS_LABELS = {
  ACTIVE: "Actif",
  ARCHIVED: "Archivé",
} as const;

export type GedCategoryKey = keyof typeof GED_CATEGORY_LABELS;
export type GedStatusKey = keyof typeof GED_STATUS_LABELS;

export const GED_ALLOWED_MIME = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]);

export const GED_MAX_BYTES = 15 * 1024 * 1024;

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

export function formatGedDate(value: Date | string | null | undefined) {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function sanitizeFileName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(0, 120) || "fichier";
}
