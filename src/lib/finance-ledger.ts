import { buildLedgerReference, paymentMethodToCashKind } from "@/lib/finance";
import { prisma } from "@/lib/prisma";

async function nextLedgerReference() {
  const year = new Date().getFullYear();
  const prefix = `ECR-${year}-`;
  const last = await prisma.ledgerEntry.findFirst({
    where: { reference: { startsWith: prefix } },
    orderBy: { reference: "desc" },
    select: { reference: true },
  });
  const seq = last ? Number(last.reference.slice(prefix.length)) + 1 : 1;
  return buildLedgerReference(Number.isFinite(seq) ? seq : 1, year);
}

async function ensureDefaultCashAccount(kind: "CASH" | "BANK" | "MOBILE") {
  const existing = await prisma.cashAccount.findFirst({
    where: { kind, isActive: true },
    orderBy: { createdAt: "asc" },
  });
  if (existing) return existing;
  const names = {
    CASH: "Caisse principale",
    BANK: "Compte bancaire",
    MOBILE: "Orange Money / Wave",
  };
  return prisma.cashAccount.create({
    data: { name: names[kind], kind, currency: "XOF" },
  });
}

async function accountByCode(code: string) {
  return prisma.ledgerAccount.findUnique({ where: { code } });
}

export async function postPaymentToLedger(opts: {
  paymentId: string;
  amount: number;
  method: string;
  paidAt: Date;
  invoiceReference: string;
  clientName: string;
  actorId?: string | null;
}) {
  const existing = await prisma.ledgerEntry.findFirst({
    where: { source: "PAYMENT", sourceId: opts.paymentId },
  });
  if (existing) return existing;

  const income = (await accountByCode("701")) || (await accountByCode("707"));
  const cashKind = paymentMethodToCashKind(opts.method);
  const assetCode =
    cashKind === "CASH" ? "570" : cashKind === "MOBILE" ? "572" : "521";
  const asset = await accountByCode(assetCode);
  if (!income || !asset) return null;

  const cashAccount = await ensureDefaultCashAccount(cashKind);
  const amount = Math.round(opts.amount);

  return prisma.ledgerEntry.create({
    data: {
      reference: await nextLedgerReference(),
      date: opts.paidAt,
      label: `Encaissement facture ${opts.invoiceReference} — ${opts.clientName}`,
      status: "POSTED",
      source: "PAYMENT",
      sourceId: opts.paymentId,
      cashAccountId: cashAccount.id,
      createdById: opts.actorId || null,
      lines: {
        create: [
          {
            accountId: asset.id,
            debit: amount,
            credit: 0,
            label: "Encaissement",
            position: 0,
          },
          {
            accountId: income.id,
            debit: 0,
            credit: amount,
            label: "Produit",
            position: 1,
          },
        ],
      },
    },
  });
}

export async function createManualLedgerEntry(opts: {
  date: Date;
  label: string;
  notes?: string | null;
  cashAccountId?: string | null;
  createdById?: string | null;
  lines: Array<{
    accountId: string;
    debit: number;
    credit: number;
    label?: string | null;
  }>;
}) {
  const totalDebit = opts.lines.reduce((s, l) => s + l.debit, 0);
  const totalCredit = opts.lines.reduce((s, l) => s + l.credit, 0);
  if (Math.abs(totalDebit - totalCredit) > 0.01) {
    throw new Error(
      `Écriture non équilibrée (débit ${totalDebit} ≠ crédit ${totalCredit}).`,
    );
  }
  if (opts.lines.length < 2) {
    throw new Error("Au moins deux lignes sont requises.");
  }

  return prisma.ledgerEntry.create({
    data: {
      reference: await nextLedgerReference(),
      date: opts.date,
      label: opts.label,
      status: "POSTED",
      source: "MANUAL",
      notes: opts.notes || null,
      cashAccountId: opts.cashAccountId || null,
      createdById: opts.createdById || null,
      lines: {
        create: opts.lines.map((line, index) => ({
          accountId: line.accountId,
          debit: Math.round(line.debit),
          credit: Math.round(line.credit),
          label: line.label || null,
          position: index,
        })),
      },
    },
    include: { lines: true },
  });
}

export { nextLedgerReference };
