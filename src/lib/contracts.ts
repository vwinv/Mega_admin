export const CONTRACT_TYPE_LABELS = {
  SERVICE: "Prestation de service",
  REFERRAL: "Apporteur d'affaires",
  MAINTENANCE: "Maintenance",
  EMPLOYMENT: "Contrat de travail",
} as const;

export const CONTRACT_STATUS_LABELS = {
  DRAFT: "Brouillon",
  ACTIVE: "Actif",
  SIGNED: "Signé",
  EXPIRED: "Expiré",
  TERMINATED: "Résilié",
} as const;

export const CONTRACT_SIGNATURE_METHOD_LABELS = {
  NONE: "Non signé",
  PHYSICAL: "Signature physique",
  ELECTRONIC: "Signature électronique",
} as const;

export type ContractTypeKey = keyof typeof CONTRACT_TYPE_LABELS;
export type ContractStatusKey = keyof typeof CONTRACT_STATUS_LABELS;
export type ContractSignatureMethodKey =
  keyof typeof CONTRACT_SIGNATURE_METHOD_LABELS;

export const CONTRACT_TEMPLATES = {
  SERVICE: {
    key: "contrat_service",
    label: "Contrat de prestation de services numériques",
    assetPath: "/assets/contrat_service.pages",
    previewPath: "/assets/contrat_service_preview.jpg",
    megaSignaturePath: "/assets/signature.PNG",
  },
} as const;

export function formatAmountXof(amount: number | null | undefined) {
  if (amount == null || Number.isNaN(amount)) return "—";
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "XOF",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatContractDate(value: Date | string | null | undefined) {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

/** Génère une référence du type CTR-2026-0001 */
export function buildContractReference(seq: number, year = new Date().getFullYear()) {
  return `CTR-${year}-${String(seq).padStart(4, "0")}`;
}

export function appBaseUrl() {
  const fromEnv =
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    process.env.APP_URL?.trim() ||
    "";
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  return "http://localhost:3000";
}

export function contractSigningUrl(token: string) {
  return `${appBaseUrl()}/sign-contrat/${token}`;
}
