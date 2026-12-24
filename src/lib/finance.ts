export const LEDGER_ACCOUNT_TYPE_LABELS = {
  ASSET: "Actif",
  LIABILITY: "Passif",
  EQUITY: "Capitaux propres",
  INCOME: "Produits (entrées)",
  EXPENSE: "Charges (sorties)",
} as const;

export const CASH_ACCOUNT_KIND_LABELS = {
  CASH: "Caisse",
  BANK: "Banque",
  MOBILE: "Mobile money",
} as const;

export const LEDGER_ENTRY_SOURCE_LABELS = {
  MANUAL: "Manuel",
  PAYMENT: "Paiement facture",
  DISBURSEMENT: "Décaissement",
  ADJUSTMENT: "Ajustement",
} as const;

export const LEDGER_ENTRY_STATUS_LABELS = {
  DRAFT: "Brouillon",
  POSTED: "Comptabilisé",
  VOID: "Annulé",
} as const;

export type LedgerAccountTypeKey = keyof typeof LEDGER_ACCOUNT_TYPE_LABELS;

/** Plan comptable de démarrage (agence digitale / PME). */
export const DEFAULT_LEDGER_ACCOUNTS: Array<{
  code: string;
  name: string;
  type: LedgerAccountTypeKey;
  description?: string;
}> = [
  { code: "521", name: "Banque", type: "ASSET", description: "Comptes bancaires" },
  { code: "570", name: "Caisse", type: "ASSET", description: "Espèces" },
  { code: "572", name: "Mobile money", type: "ASSET" },
  { code: "411", name: "Clients", type: "ASSET", description: "Créances clients" },
  { code: "401", name: "Fournisseurs", type: "LIABILITY" },
  { code: "101", name: "Capital", type: "EQUITY" },
  { code: "701", name: "Ventes de prestations", type: "INCOME" },
  { code: "707", name: "Autres produits", type: "INCOME" },
  { code: "601", name: "Achats", type: "EXPENSE" },
  { code: "604", name: "Sous-traitance", type: "EXPENSE" },
  { code: "613", name: "Locations", type: "EXPENSE" },
  { code: "622", name: "Honoraires / commissions", type: "EXPENSE" },
  { code: "624", name: "Transports", type: "EXPENSE" },
  { code: "625", name: "Déplacements / missions", type: "EXPENSE" },
  { code: "626", name: "Frais postaux et télécom", type: "EXPENSE" },
  { code: "627", name: "Services bancaires", type: "EXPENSE" },
  { code: "628", name: "Divers (charges externes)", type: "EXPENSE" },
  { code: "641", name: "Rémunérations", type: "EXPENSE" },
  { code: "661", name: "Charges d'intérêts", type: "EXPENSE" },
];

export const DEFAULT_CASH_ACCOUNTS = [
  { name: "Caisse principale", kind: "CASH" as const },
  { name: "Compte bancaire", kind: "BANK" as const },
  { name: "Orange Money / Wave", kind: "MOBILE" as const },
];

export function formatFinanceDate(value: Date | string | null | undefined) {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function buildLedgerReference(
  seq: number,
  year = new Date().getFullYear(),
) {
  return `ECR-${year}-${String(seq).padStart(4, "0")}`;
}

/** Solde d'un compte : Actif/Charge = débit − crédit ; Passif/Produit/Capitaux = crédit − débit */
export function accountBalance(
  type: LedgerAccountTypeKey,
  debit: number,
  credit: number,
) {
  if (type === "ASSET" || type === "EXPENSE") return debit - credit;
  return credit - debit;
}

export function paymentMethodToCashKind(
  method: string,
): "CASH" | "BANK" | "MOBILE" {
  if (method === "CASH") return "CASH";
  if (method === "MOBILE_MONEY") return "MOBILE";
  return "BANK";
}
