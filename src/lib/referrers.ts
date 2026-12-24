export const REFERRER_STATUS_LABELS = {
  ACTIVE: "Actif",
  INACTIVE: "Inactif",
  ARCHIVED: "Archivé",
} as const;

export type ReferrerStatusKey = keyof typeof REFERRER_STATUS_LABELS;
