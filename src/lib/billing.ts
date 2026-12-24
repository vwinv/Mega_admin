export const QUOTE_STATUS_LABELS = {
  DRAFT: "Brouillon",
  SENT: "Envoyé",
  ACCEPTED: "Accepté",
  REJECTED: "Refusé",
  EXPIRED: "Expiré",
  CONVERTED: "Converti",
} as const;

export const INVOICE_STATUS_LABELS = {
  DRAFT: "Brouillon",
  SENT: "Envoyée",
  PARTIALLY_PAID: "Partiellement payée",
  PAID: "Payée",
  OVERDUE: "En retard",
  CANCELLED: "Annulée",
  SUPERSEDED: "Reconduite",
} as const;

export const PAYMENT_METHOD_LABELS = {
  CASH: "Espèces",
  TRANSFER: "Virement",
  CHECK: "Chèque",
  MOBILE_MONEY: "Mobile money",
  CARD: "Carte",
  OTHER: "Autre",
} as const;

export const DISCOUNT_TYPE_LABELS = {
  AMOUNT: "Montant (FCFA)",
  PERCENT: "Pourcentage (%)",
} as const;

export const DOC_SIGNATURE_METHOD_LABELS = {
  NONE: "Non signé",
  PHYSICAL: "Signature physique",
  ELECTRONIC: "Signature électronique",
} as const;

export const QUOTE_ACCEPTANCE_LABELS = {
  NONE: "En attente",
  PHYSICAL: "Bon pour accord (physique)",
  ELECTRONIC: "Bon pour accord (en ligne)",
} as const;

export type QuoteStatusKey = keyof typeof QUOTE_STATUS_LABELS;
export type InvoiceStatusKey = keyof typeof INVOICE_STATUS_LABELS;
export type PaymentMethodKey = keyof typeof PAYMENT_METHOD_LABELS;
export type DiscountTypeKey = keyof typeof DISCOUNT_TYPE_LABELS;

export function formatXof(amount: number | null | undefined) {
  if (amount == null || Number.isNaN(amount)) return "—";
  return new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatBillingDate(value: Date | string | null | undefined) {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function buildDocReference(
  prefix: "DEV" | "FAC" | "REC",
  seq: number,
  year = new Date().getFullYear(),
) {
  return `${prefix}-${year}-${String(seq).padStart(4, "0")}`;
}

export function computeLineAmount(quantity: number, unitPrice: number) {
  return Math.round(quantity * unitPrice);
}

export function computeDocumentTotals(input: {
  lines: Array<{ quantity: number; unitPrice: number }>;
  applyTax: boolean;
  taxRate: number;
  applyDiscount: boolean;
  discountType: "AMOUNT" | "PERCENT";
  discountValue: number;
  carriedBalance?: number;
}) {
  const subtotal = input.lines.reduce(
    (sum, line) => sum + computeLineAmount(line.quantity, line.unitPrice),
    0,
  );

  let discountAmount = 0;
  if (input.applyDiscount && input.discountValue > 0) {
    discountAmount =
      input.discountType === "PERCENT"
        ? Math.round(subtotal * (input.discountValue / 100))
        : Math.round(input.discountValue);
    discountAmount = Math.min(discountAmount, subtotal);
  }

  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const taxAmount =
    input.applyTax && input.taxRate > 0
      ? Math.round(afterDiscount * (input.taxRate / 100))
      : 0;
  const linesTotal = afterDiscount + taxAmount;
  const carriedBalance = Math.max(0, Math.round(input.carriedBalance || 0));
  const total = linesTotal + carriedBalance;

  return {
    subtotal,
    discountAmount,
    taxAmount,
    linesTotal,
    carriedBalance,
    total,
  };
}

/** @deprecated use computeDocumentTotals */
export function computeTotals(
  lines: Array<{ quantity: number; unitPrice: number }>,
  taxRate: number,
) {
  return computeDocumentTotals({
    lines,
    applyTax: taxRate > 0,
    taxRate,
    applyDiscount: false,
    discountType: "PERCENT",
    discountValue: 0,
  });
}

export function invoiceStatusFromPayments(total: number, amountPaid: number) {
  if (amountPaid <= 0) return "SENT" as const;
  if (amountPaid + 0.0001 >= total) return "PAID" as const;
  return "PARTIALLY_PAID" as const;
}

export function invoiceRemaining(total: number, amountPaid: number) {
  return Math.max(0, Math.round(total - amountPaid));
}

export function appBaseUrl() {
  const fromEnv =
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    process.env.APP_URL?.trim() ||
    "";
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  return "http://localhost:3000";
}

export function quoteShareUrl(token: string) {
  return `${appBaseUrl()}/voir-devis/${token}`;
}

export function invoiceShareUrl(token: string) {
  return `${appBaseUrl()}/voir-facture/${token}`;
}

export function quoteSigningUrl(token: string) {
  return `${appBaseUrl()}/sign-devis/${token}`;
}

export function whatsappShareUrl(phone: string | null | undefined, text: string) {
  const digits = (phone || "").replace(/\D/g, "");
  const base = digits
    ? `https://wa.me/${digits.startsWith("221") ? digits : `221${digits.replace(/^0/, "")}`}`
    : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(text)}`;
}

export function mailtoShareUrl(
  email: string | null | undefined,
  subject: string,
  body: string,
) {
  const to = email?.trim() || "";
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
