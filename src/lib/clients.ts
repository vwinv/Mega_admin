export const CLIENT_TYPE_LABELS = {
  COMPANY: "Entreprise",
  INDIVIDUAL: "Personne physique",
} as const;

export const CLIENT_STATUS_LABELS = {
  ACTIVE: "Actif",
  INACTIVE: "Inactif",
  ARCHIVED: "Archivé",
} as const;

export type ClientTypeKey = keyof typeof CLIENT_TYPE_LABELS;
export type ClientStatusKey = keyof typeof CLIENT_STATUS_LABELS;
