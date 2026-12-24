"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { writeAuditLog } from "@/lib/audit";
import { requirePermission } from "@/lib/auth";
import {
  buildDocReference,
  computeDocumentTotals,
  computeLineAmount,
  invoiceRemaining,
  invoiceStatusFromPayments,
  quoteShareUrl,
  quoteSigningUrl,
} from "@/lib/billing";
import { postPaymentToLedger } from "@/lib/finance-ledger";
import { acceptQuoteAndCreateContract } from "@/lib/quote-workflow";
import { prisma } from "@/lib/prisma";

export type BillingFormState =
  | {
      errors?: Record<string, string[] | undefined>;
      message?: string;
    }
  | undefined;

const LineSchema = z.object({
  description: z.string().trim().min(1),
  duration: z.string().optional(),
  quantity: z.coerce.number().positive(),
  unitPrice: z.coerce.number().min(0),
});

const DocSchema = z.object({
  clientId: z.string().min(1, "Sélectionnez un client."),
  title: z.string().trim().min(3, "Titre requis."),
  issueDate: z.string().optional(),
  dueOrValid: z.string().optional(),
  applyTax: z.boolean(),
  taxRate: z.coerce.number().min(0).max(100).default(18),
  applyDiscount: z.boolean(),
  discountType: z.enum(["AMOUNT", "PERCENT"]).default("PERCENT"),
  discountValue: z.coerce.number().min(0).default(0),
  previousInvoiceId: z.string().optional(),
  notes: z.string().optional(),
  paymentTerms: z.string().optional(),
  lines: z.array(LineSchema).min(1, "Ajoutez au moins une ligne."),
});

function emptyToNull(value?: string) {
  const v = value?.trim();
  return v ? v : null;
}

function parseDate(value?: string) {
  if (!value?.trim()) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function parseBool(value: FormDataEntryValue | null) {
  return value === "on" || value === "true" || value === "1";
}

function parseLines(formData: FormData) {
  const descriptions = formData.getAll("lineDescription").map(String);
  const durations = formData.getAll("lineDuration").map(String);
  const quantities = formData.getAll("lineQuantity").map(String);
  const unitPrices = formData.getAll("lineUnitPrice").map(String);
  return descriptions
    .map((description, index) => ({
      description,
      duration: durations[index] || undefined,
      quantity: quantities[index] || "1",
      unitPrice: unitPrices[index] || "0",
    }))
    .filter((line) => line.description.trim());
}

function parseDocForm(formData: FormData) {
  return DocSchema.safeParse({
    clientId: formData.get("clientId"),
    title: formData.get("title"),
    issueDate: formData.get("issueDate") || undefined,
    dueOrValid: formData.get("dueOrValid") || undefined,
    applyTax: parseBool(formData.get("applyTax")),
    taxRate: formData.get("taxRate") || 18,
    applyDiscount: parseBool(formData.get("applyDiscount")),
    discountType: formData.get("discountType") || "PERCENT",
    discountValue: formData.get("discountValue") || 0,
    previousInvoiceId: formData.get("previousInvoiceId") || undefined,
    notes: formData.get("notes") || undefined,
    paymentTerms: formData.get("paymentTerms") || undefined,
    lines: parseLines(formData),
  });
}

async function nextReference(prefix: "DEV" | "FAC" | "REC") {
  const year = new Date().getFullYear();
  const start = `${prefix}-${year}-`;
  let lastRef: string | undefined;
  if (prefix === "DEV") {
    const last = await prisma.quote.findFirst({
      where: { reference: { startsWith: start } },
      orderBy: { reference: "desc" },
      select: { reference: true },
    });
    lastRef = last?.reference;
  } else if (prefix === "FAC") {
    const last = await prisma.invoice.findFirst({
      where: { reference: { startsWith: start } },
      orderBy: { reference: "desc" },
      select: { reference: true },
    });
    lastRef = last?.reference;
  } else {
    const last = await prisma.receipt.findFirst({
      where: { reference: { startsWith: start } },
      orderBy: { reference: "desc" },
      select: { reference: true },
    });
    lastRef = last?.reference;
  }
  const seq = lastRef ? Number(lastRef.slice(start.length)) + 1 : 1;
  return buildDocReference(prefix, Number.isFinite(seq) ? seq : 1, year);
}

function makeToken() {
  return randomBytes(24).toString("hex");
}

export async function createQuote(
  _prev: BillingFormState,
  formData: FormData,
): Promise<BillingFormState> {
  const user = await requirePermission("devis:creer");
  const parsed = parseDocForm(formData);
  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Vérifiez le devis.",
    };
  }

  const data = parsed.data;
  const client = await prisma.client.findUnique({ where: { id: data.clientId } });
  if (!client) return { message: "Client introuvable." };

  const totals = computeDocumentTotals({
    lines: data.lines,
    applyTax: data.applyTax,
    taxRate: data.taxRate,
    applyDiscount: data.applyDiscount,
    discountType: data.discountType,
    discountValue: data.discountValue,
  });

  const quote = await prisma.quote.create({
    data: {
      reference: await nextReference("DEV"),
      clientId: data.clientId,
      title: data.title,
      status: "DRAFT",
      issueDate: parseDate(data.issueDate) || new Date(),
      validUntil: parseDate(data.dueOrValid),
      applyTax: data.applyTax,
      taxRate: data.applyTax ? data.taxRate : 0,
      applyDiscount: data.applyDiscount,
      discountType: data.discountType,
      discountValue: data.applyDiscount ? data.discountValue : 0,
      discountAmount: totals.discountAmount,
      subtotal: totals.subtotal,
      taxAmount: totals.taxAmount,
      total: totals.total,
      notes: emptyToNull(data.notes),
      paymentTerms: emptyToNull(data.paymentTerms),
      shareToken: makeToken(),
      lines: {
        create: data.lines.map((line, index) => ({
          description: line.description,
          duration: emptyToNull(line.duration),
          quantity: line.quantity,
          unitPrice: line.unitPrice,
          amount: computeLineAmount(line.quantity, line.unitPrice),
          position: index,
        })),
      },
    },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "quote.created",
    resource: "quote",
    resourceId: quote.id,
    metadata: { reference: quote.reference },
  });

  revalidatePath("/facturation");
  redirect(`/facturation/devis/${quote.id}`);
}

export async function updateQuote(
  quoteId: string,
  _prev: BillingFormState,
  formData: FormData,
): Promise<BillingFormState> {
  const user = await requirePermission("devis:modifier");
  const existing = await prisma.quote.findUnique({
    where: { id: quoteId },
    select: {
      id: true,
      reference: true,
      status: true,
      signedAt: true,
      contract: { select: { id: true } },
    },
  });
  if (!existing) return { message: "Devis introuvable." };
  if (
    existing.signedAt ||
    existing.contract ||
    existing.status === "ACCEPTED" ||
    existing.status === "CONVERTED"
  ) {
    return {
      message:
        "Ce devis a déjà été accepté / converti — modification impossible.",
    };
  }

  const parsed = parseDocForm(formData);
  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Vérifiez le devis.",
    };
  }

  const data = parsed.data;
  const client = await prisma.client.findUnique({ where: { id: data.clientId } });
  if (!client) return { message: "Client introuvable." };

  const totals = computeDocumentTotals({
    lines: data.lines,
    applyTax: data.applyTax,
    taxRate: data.taxRate,
    applyDiscount: data.applyDiscount,
    discountType: data.discountType,
    discountValue: data.discountValue,
  });

  await prisma.$transaction(async (tx) => {
    await tx.quoteLine.deleteMany({ where: { quoteId } });
    await tx.quote.update({
      where: { id: quoteId },
      data: {
        clientId: data.clientId,
        title: data.title,
        issueDate: parseDate(data.issueDate) || new Date(),
        validUntil: parseDate(data.dueOrValid),
        applyTax: data.applyTax,
        taxRate: data.applyTax ? data.taxRate : 0,
        applyDiscount: data.applyDiscount,
        discountType: data.discountType,
        discountValue: data.applyDiscount ? data.discountValue : 0,
        discountAmount: totals.discountAmount,
        subtotal: totals.subtotal,
        taxAmount: totals.taxAmount,
        total: totals.total,
        notes: emptyToNull(data.notes),
        paymentTerms: emptyToNull(data.paymentTerms),
        lines: {
          create: data.lines.map((line, index) => ({
            description: line.description,
            duration: emptyToNull(line.duration),
            quantity: line.quantity,
            unitPrice: line.unitPrice,
            amount: computeLineAmount(line.quantity, line.unitPrice),
            position: index,
          })),
        },
      },
    });
  });

  await writeAuditLog({
    actorId: user.id,
    action: "quote.updated",
    resource: "quote",
    resourceId: quoteId,
    metadata: { reference: existing.reference },
  });

  revalidatePath("/facturation");
  revalidatePath("/facturation/devis");
  revalidatePath(`/facturation/devis/${quoteId}`);
  redirect(`/facturation/devis/${quoteId}`);
}

export async function createInvoice(
  _prev: BillingFormState,
  formData: FormData,
): Promise<BillingFormState> {
  const user = await requirePermission("factures:creer");
  const parsed = parseDocForm(formData);
  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Vérifiez la facture.",
    };
  }

  const data = parsed.data;
  const client = await prisma.client.findUnique({ where: { id: data.clientId } });
  if (!client) return { message: "Client introuvable." };

  let carriedBalance = 0;
  let previousInvoiceId: string | null = null;
  if (data.previousInvoiceId) {
    const previous = await prisma.invoice.findUnique({
      where: { id: data.previousInvoiceId },
    });
    if (!previous || previous.clientId !== data.clientId) {
      return { message: "Facture précédente invalide." };
    }
    if (previous.status === "SUPERSEDED" || previous.status === "CANCELLED") {
      return { message: "Cette facture ne peut plus être reconduite." };
    }
    carriedBalance = invoiceRemaining(previous.total, previous.amountPaid);
    previousInvoiceId = previous.id;
  }

  const totals = computeDocumentTotals({
    lines: data.lines,
    applyTax: data.applyTax,
    taxRate: data.taxRate,
    applyDiscount: data.applyDiscount,
    discountType: data.discountType,
    discountValue: data.discountValue,
    carriedBalance,
  });

  const reference = await nextReference("FAC");
  const invoice = await prisma.$transaction(async (tx) => {
    const created = await tx.invoice.create({
      data: {
        reference,
        clientId: data.clientId,
        previousInvoiceId,
        title: data.title,
        status: "DRAFT",
        issueDate: parseDate(data.issueDate) || new Date(),
        dueDate: parseDate(data.dueOrValid),
        applyTax: data.applyTax,
        taxRate: data.applyTax ? data.taxRate : 0,
        applyDiscount: data.applyDiscount,
        discountType: data.discountType,
        discountValue: data.applyDiscount ? data.discountValue : 0,
        discountAmount: totals.discountAmount,
        carriedBalance: totals.carriedBalance,
        subtotal: totals.subtotal,
        taxAmount: totals.taxAmount,
        linesTotal: totals.linesTotal,
        total: totals.total,
        amountPaid: 0,
        notes: emptyToNull(data.notes),
        paymentTerms: emptyToNull(data.paymentTerms),
        shareToken: makeToken(),
        lines: {
          create: data.lines.map((line, index) => ({
            description: line.description,
            duration: emptyToNull(line.duration),
            quantity: line.quantity,
            unitPrice: line.unitPrice,
            amount: computeLineAmount(line.quantity, line.unitPrice),
            position: index,
          })),
        },
      },
    });

    if (previousInvoiceId) {
      await tx.invoice.update({
        where: { id: previousInvoiceId },
        data: { status: "SUPERSEDED" },
      });
    }

    return created;
  });

  await writeAuditLog({
    actorId: user.id,
    action: "invoice.created",
    resource: "invoice",
    resourceId: invoice.id,
    metadata: {
      reference: invoice.reference,
      previousInvoiceId,
      carriedBalance,
    },
  });

  revalidatePath("/facturation");
  redirect(`/facturation/factures/${invoice.id}`);
}

export async function convertQuoteToInvoice(
  quoteId: string,
  _formData?: FormData,
) {
  const user = await requirePermission("factures:creer");
  const quote = await prisma.quote.findUnique({
    where: { id: quoteId },
    include: { lines: { orderBy: { position: "asc" } } },
  });
  if (!quote) redirect("/facturation/devis");
  if (quote.status === "CONVERTED") {
    const existing = await prisma.invoice.findFirst({
      where: { quoteId: quote.id },
      orderBy: { createdAt: "desc" },
    });
    if (existing) redirect(`/facturation/factures/${existing.id}`);
  }

  const invoice = await prisma.invoice.create({
    data: {
      reference: await nextReference("FAC"),
      clientId: quote.clientId,
      quoteId: quote.id,
      title: quote.title,
      status: "DRAFT",
      issueDate: new Date(),
      dueDate: quote.validUntil,
      applyTax: quote.applyTax,
      taxRate: quote.taxRate,
      applyDiscount: quote.applyDiscount,
      discountType: quote.discountType,
      discountValue: quote.discountValue,
      discountAmount: quote.discountAmount,
      carriedBalance: 0,
      subtotal: quote.subtotal,
      taxAmount: quote.taxAmount,
      linesTotal: quote.total,
      total: quote.total,
      amountPaid: 0,
      notes: quote.notes,
      paymentTerms: quote.paymentTerms,
      shareToken: makeToken(),
      lines: {
        create: quote.lines.map((line) => ({
          description: line.description,
          duration: line.duration,
          quantity: line.quantity,
          unitPrice: line.unitPrice,
          amount: line.amount,
          position: line.position,
        })),
      },
    },
  });

  await prisma.quote.update({
    where: { id: quote.id },
    data: { status: "CONVERTED" },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "quote.converted",
    resource: "quote",
    resourceId: quote.id,
    metadata: { invoiceId: invoice.id, invoiceReference: invoice.reference },
  });

  revalidatePath("/facturation");
  redirect(`/facturation/factures/${invoice.id}`);
}

const PaymentSchema = z.object({
  amount: z.coerce.number().positive("Montant invalide."),
  method: z.enum([
    "CASH",
    "TRANSFER",
    "CHECK",
    "MOBILE_MONEY",
    "CARD",
    "OTHER",
  ]),
  paidAt: z.string().optional(),
  reference: z.string().optional(),
  notes: z.string().optional(),
});

export async function registerPayment(
  invoiceId: string,
  _prev: BillingFormState,
  formData: FormData,
): Promise<BillingFormState> {
  const user = await requirePermission("paiements:creer");
  const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });
  if (!invoice) return { message: "Facture introuvable." };
  if (invoice.status === "CANCELLED" || invoice.status === "SUPERSEDED") {
    return { message: "Impossible de payer cette facture." };
  }

  const parsed = PaymentSchema.safeParse({
    amount: formData.get("amount"),
    method: formData.get("method") || "TRANSFER",
    paidAt: formData.get("paidAt") || undefined,
    reference: formData.get("reference") || undefined,
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Vérifiez le paiement.",
    };
  }

  const data = parsed.data;
  const remaining = invoiceRemaining(invoice.total, invoice.amountPaid);
  if (data.amount > remaining + 0.01) {
    return {
      message: `Le montant dépasse le solde restant (${remaining} XOF).`,
    };
  }

  const receiptReference = await nextReference("REC");
  const payment = await prisma.payment.create({
    data: {
      invoiceId: invoice.id,
      amount: data.amount,
      method: data.method,
      paidAt: parseDate(data.paidAt) || new Date(),
      reference: emptyToNull(data.reference),
      notes: emptyToNull(data.notes),
      receipt: {
        create: {
          reference: receiptReference,
          issuedAt: parseDate(data.paidAt) || new Date(),
        },
      },
    },
    include: { receipt: true },
  });

  const amountPaid = invoice.amountPaid + data.amount;
  await prisma.invoice.update({
    where: { id: invoice.id },
    data: {
      amountPaid,
      status: invoiceStatusFromPayments(invoice.total, amountPaid),
    },
  });

  const client = await prisma.client.findUnique({
    where: { id: invoice.clientId },
    select: { name: true },
  });

  await postPaymentToLedger({
    paymentId: payment.id,
    amount: data.amount,
    method: data.method,
    paidAt: payment.paidAt,
    invoiceReference: invoice.reference,
    clientName: client?.name || "Client",
    actorId: user.id,
  });

  await writeAuditLog({
    actorId: user.id,
    action: "payment.registered",
    resource: "payment",
    resourceId: payment.id,
    metadata: {
      invoiceId: invoice.id,
      amount: data.amount,
      receipt: payment.receipt?.reference,
    },
  });

  revalidatePath("/facturation");
  revalidatePath("/finance");
  revalidatePath("/finance/journal");
  revalidatePath(`/facturation/factures/${invoice.id}`);
  if (payment.receipt) redirect(`/facturation/recus/${payment.receipt.id}`);
  redirect(`/facturation/factures/${invoice.id}`);
}

export async function ensureQuoteShareLink(quoteId: string, _formData?: FormData) {
  await requirePermission("devis:modifier");
  const quote = await prisma.quote.findUnique({ where: { id: quoteId } });
  if (!quote) redirect("/facturation/devis");
  if (!quote.shareToken) {
    await prisma.quote.update({
      where: { id: quoteId },
      data: { shareToken: makeToken() },
    });
  }
  revalidatePath(`/facturation/devis/${quoteId}`);
  redirect(`/facturation/devis/${quoteId}?partage=1`);
}

export async function ensureInvoiceShareLink(
  invoiceId: string,
  _formData?: FormData,
) {
  await requirePermission("factures:modifier");
  const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });
  if (!invoice) redirect("/facturation/factures");
  if (!invoice.shareToken) {
    await prisma.invoice.update({
      where: { id: invoiceId },
      data: { shareToken: makeToken() },
    });
  }
  revalidatePath(`/facturation/factures/${invoiceId}`);
  redirect(`/facturation/factures/${invoiceId}?partage=1`);
}

/** Lien public « Bon pour accord » (pas de signature sur le devis). */
export async function createQuoteAcceptanceLink(
  quoteId: string,
  _formData?: FormData,
) {
  const user = await requirePermission("devis:modifier");
  const quote = await prisma.quote.findUnique({ where: { id: quoteId } });
  if (!quote) redirect("/facturation/devis");
  if (quote.signedAt) {
    redirect(`/facturation/devis/${quoteId}`);
  }

  const token = makeToken();
  await prisma.quote.update({
    where: { id: quoteId },
    data: {
      signingToken: token,
      signingTokenExpiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
      shareToken: quote.shareToken || makeToken(),
      status: quote.status === "DRAFT" ? "SENT" : quote.status,
    },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "quote.acceptance_link.created",
    resource: "quote",
    resourceId: quoteId,
    metadata: { url: quoteSigningUrl(token) },
  });

  revalidatePath(`/facturation/devis/${quoteId}`);
  redirect(`/facturation/devis/${quoteId}?lien=1`);
}

/** Alias conservé pour les imports existants. */
export const createQuoteSigningLink = createQuoteAcceptanceLink;

/** Notifie un bon pour accord physique → génère le contrat. */
export async function markQuotePhysicallyAccepted(
  quoteId: string,
  _formData?: FormData,
) {
  const user = await requirePermission("devis:modifier");
  const result = await acceptQuoteAndCreateContract({
    quoteId,
    method: "PHYSICAL",
    actorId: user.id,
  });
  if (!result) redirect("/facturation/devis");

  revalidatePath("/facturation");
  revalidatePath("/contrats");
  revalidatePath(`/facturation/devis/${quoteId}`);
  revalidatePath(`/contrats/${result.contract.id}`);
  redirect(`/contrats/${result.contract.id}/edit`);
}

export const markQuotePhysicallySigned = markQuotePhysicallyAccepted;

export type PublicSignState =
  | { errors?: Record<string, string[] | undefined>; message?: string }
  | undefined;

/** Bon pour accord électronique → génère le contrat à signer. */
export async function acceptQuoteElectronically(
  _prev: PublicSignState,
  formData: FormData,
): Promise<PublicSignState> {
  const token = String(formData.get("token") || "");
  const signerName = String(formData.get("signerName") || "").trim();
  const accept = formData.get("accept");

  if (!token || signerName.length < 2) {
    return { message: "Indiquez votre nom pour valider." };
  }
  if (accept !== "on") {
    return { message: "Cochez « Bon pour accord » pour continuer." };
  }

  const quote = await prisma.quote.findFirst({ where: { signingToken: token } });
  if (!quote) return { message: "Lien invalide ou expiré." };
  if (quote.signedAt) redirect(`/sign-devis/${token}/merci`);
  if (
    quote.signingTokenExpiresAt &&
    quote.signingTokenExpiresAt.getTime() < Date.now()
  ) {
    return { message: "Ce lien a expiré." };
  }

  const result = await acceptQuoteAndCreateContract({
    quoteId: quote.id,
    method: "ELECTRONIC",
    acceptedByName: signerName,
    actorId: null,
  });
  if (!result) return { message: "Impossible de valider ce devis." };

  revalidatePath(`/facturation/devis/${quote.id}`);
  revalidatePath("/contrats");
  revalidatePath(`/contrats/${result.contract.id}`);
  redirect(`/sign-devis/${token}/merci`);
}

/** Alias : l’ancien flux « signature devis » est devenu un accord. */
export const signQuoteElectronically = acceptQuoteElectronically;

export async function deleteQuote(quoteId: string, _formData?: FormData) {
  const user = await requirePermission("devis:supprimer");
  const quote = await prisma.quote.findUnique({ where: { id: quoteId } });
  if (!quote) redirect("/facturation/devis");
  if (quote.status === "CONVERTED") redirect(`/facturation/devis/${quoteId}`);
  await prisma.quote.delete({ where: { id: quoteId } });
  await writeAuditLog({
    actorId: user.id,
    action: "quote.deleted",
    resource: "quote",
    resourceId: quoteId,
    metadata: { reference: quote.reference },
  });
  revalidatePath("/facturation");
  redirect("/facturation/devis");
}

export async function deleteInvoice(invoiceId: string, _formData?: FormData) {
  const user = await requirePermission("factures:supprimer");
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: { payments: true, nextInvoices: true },
  });
  if (!invoice) redirect("/facturation/factures");
  if (invoice.payments.length > 0 || invoice.nextInvoices.length > 0) {
    redirect(`/facturation/factures/${invoiceId}`);
  }
  await prisma.invoice.delete({ where: { id: invoiceId } });
  await writeAuditLog({
    actorId: user.id,
    action: "invoice.deleted",
    resource: "invoice",
    resourceId: invoiceId,
    metadata: { reference: invoice.reference },
  });
  revalidatePath("/facturation");
  redirect("/facturation/factures");
}

export { quoteShareUrl };
