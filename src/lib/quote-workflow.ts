import { randomBytes } from "crypto";
import { writeAuditLog } from "@/lib/audit";
import { buildDocReference } from "@/lib/billing";
import { buildContractReference, contractSigningUrl } from "@/lib/contracts";
import { prisma } from "@/lib/prisma";

const DEPOSIT_RATE = 0.4;

function makeToken() {
  return randomBytes(24).toString("hex");
}

async function nextContractReference() {
  const year = new Date().getFullYear();
  const prefix = `CTR-${year}-`;
  const last = await prisma.contract.findFirst({
    where: { reference: { startsWith: prefix } },
    orderBy: { reference: "desc" },
    select: { reference: true },
  });
  const seq = last ? Number(last.reference.slice(prefix.length)) + 1 : 1;
  return buildContractReference(Number.isFinite(seq) ? seq : 1, year);
}

async function nextInvoiceReference() {
  const year = new Date().getFullYear();
  const prefix = `FAC-${year}-`;
  const last = await prisma.invoice.findFirst({
    where: { reference: { startsWith: prefix } },
    orderBy: { reference: "desc" },
    select: { reference: true },
  });
  const seq = last ? Number(last.reference.slice(prefix.length)) + 1 : 1;
  return buildDocReference("FAC", Number.isFinite(seq) ? seq : 1, year);
}

/** Marque le devis accepté et génère le contrat prêt à signer. */
export async function acceptQuoteAndCreateContract(opts: {
  quoteId: string;
  method: "PHYSICAL" | "ELECTRONIC";
  acceptedByName?: string | null;
  actorId?: string | null;
}) {
  const quote = await prisma.quote.findUnique({
    where: { id: opts.quoteId },
    include: {
      client: { include: { contacts: { where: { isPrimary: true }, take: 1 } } },
      lines: { orderBy: { position: "asc" } },
      contract: true,
    },
  });
  if (!quote) return null;
  if (quote.signedAt && quote.contract) {
    return { quote, contract: quote.contract, created: false as const };
  }

  const now = new Date();
  const client = quote.client;
  const primary = client.contacts[0];
  const partyName = client.legalName || client.name;
  const linesSummary = quote.lines
    .map((line) => `• ${line.description}`)
    .join("\n");

  const updatedQuote = await prisma.quote.update({
    where: { id: quote.id },
    data: {
      signatureMethod: opts.method,
      signedAt: now,
      clientSignerName: opts.acceptedByName || null,
      clientSignatureData: null,
      status: quote.status === "CONVERTED" ? "CONVERTED" : "ACCEPTED",
      signingTokenExpiresAt: now,
    },
  });

  if (quote.contract) {
    await writeAuditLog({
      actorId: opts.actorId ?? null,
      action:
        opts.method === "PHYSICAL"
          ? "quote.accepted.physical"
          : "quote.accepted.electronic",
      resource: "quote",
      resourceId: quote.id,
      metadata: { reference: quote.reference, contractId: quote.contract.id },
    });
    return { quote: updatedQuote, contract: quote.contract, created: false as const };
  }

  const signingToken = makeToken();
  const contract = await prisma.contract.create({
    data: {
      reference: await nextContractReference(),
      type: "SERVICE",
      status: "ACTIVE",
      signatureMethod: "NONE",
      signedAt: null,
      templateKey: "contrat_service",
      clientId: quote.clientId,
      quoteId: quote.id,
      title: `Contrat — ${quote.title}`,
      partyName,
      partyLegalForm:
        client.type === "COMPANY" ? "Société" : "Personne physique",
      partyAddress: [client.address, client.city, client.country]
        .filter(Boolean)
        .join(", ") || null,
      partyNinea: client.type === "COMPANY" ? client.taxId : null,
      partyCni: client.type === "INDIVIDUAL" ? client.taxId : null,
      partyRccm: null,
      partyRepresentative:
        client.type === "COMPANY" && primary
          ? `${primary.firstName} ${primary.lastName}`.trim()
          : null,
      partyPhone: client.phone || primary?.phone || null,
      partyEmail: client.email || primary?.email || null,
      objectDescription:
        `Prestation(s) selon le devis ${quote.reference} :\n${linesSummary || quote.title}`,
      referenceDocs: `Devis ${quote.reference}`,
      amount: quote.total,
      validationDays: 14,
      notes: quote.notes,
      signingToken,
      signingTokenExpiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
    },
  });

  await writeAuditLog({
    actorId: opts.actorId ?? null,
    action:
      opts.method === "PHYSICAL"
        ? "quote.accepted.physical"
        : "quote.accepted.electronic",
    resource: "quote",
    resourceId: quote.id,
    metadata: {
      reference: quote.reference,
      contractId: contract.id,
      contractReference: contract.reference,
      signingUrl: contractSigningUrl(signingToken),
    },
  });

  await writeAuditLog({
    actorId: opts.actorId ?? null,
    action: "contract.created.from_quote",
    resource: "contract",
    resourceId: contract.id,
    metadata: {
      reference: contract.reference,
      quoteId: quote.id,
      quoteReference: quote.reference,
    },
  });

  return { quote: updatedQuote, contract, created: true as const };
}

/** Après signature du contrat : première facture d'acompte 40 %. */
export async function createDepositInvoiceFromContract(opts: {
  contractId: string;
  actorId?: string | null;
}) {
  const contract = await prisma.contract.findUnique({
    where: { id: opts.contractId },
    include: {
      quote: true,
      invoices: { select: { id: true }, take: 1 },
    },
  });
  if (!contract?.quote) return null;
  if (contract.invoices.length > 0) {
    return { invoiceId: contract.invoices[0].id, created: false as const };
  }

  const existing = await prisma.invoice.findFirst({
    where: { quoteId: contract.quoteId!, contractId: contract.id },
    select: { id: true },
  });
  if (existing) {
    return { invoiceId: existing.id, created: false as const };
  }

  const quote = contract.quote;
  const deposit = Math.max(1, Math.round(quote.total * DEPOSIT_RATE));
  const title = `Acompte 40% — ${quote.title}`;

  const invoice = await prisma.invoice.create({
    data: {
      reference: await nextInvoiceReference(),
      clientId: quote.clientId,
      quoteId: quote.id,
      contractId: contract.id,
      title,
      status: "SENT",
      issueDate: new Date(),
      applyTax: false,
      taxRate: 0,
      applyDiscount: false,
      discountType: "PERCENT",
      discountValue: 0,
      discountAmount: 0,
      carriedBalance: 0,
      subtotal: deposit,
      taxAmount: 0,
      linesTotal: deposit,
      total: deposit,
      amountPaid: 0,
      notes: `Acompte de 40 % sur le devis ${quote.reference} (total ${quote.total} XOF), généré à la signature du contrat ${contract.reference}.`,
      paymentTerms: "Acompte de 40 % à la signature du contrat.",
      shareToken: makeToken(),
      lines: {
        create: [
          {
            description: `Acompte de 40 % — ${quote.title} (devis ${quote.reference})`,
            duration: null,
            quantity: 1,
            unitPrice: deposit,
            amount: deposit,
            position: 0,
          },
        ],
      },
    },
  });

  await prisma.quote.update({
    where: { id: quote.id },
    data: { status: "CONVERTED" },
  });

  await writeAuditLog({
    actorId: opts.actorId ?? null,
    action: "invoice.deposit.created",
    resource: "invoice",
    resourceId: invoice.id,
    metadata: {
      reference: invoice.reference,
      contractId: contract.id,
      quoteId: quote.id,
      amount: deposit,
      rate: DEPOSIT_RATE,
    },
  });

  return { invoiceId: invoice.id, created: true as const };
}
