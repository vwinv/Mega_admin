"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { writeAuditLog } from "@/lib/audit";
import { requirePermission } from "@/lib/auth";
import {
  DEFAULT_CASH_ACCOUNTS,
  DEFAULT_LEDGER_ACCOUNTS,
} from "@/lib/finance";
import { createManualLedgerEntry } from "@/lib/finance-ledger";
import { prisma } from "@/lib/prisma";

export type FinanceFormState =
  | { errors?: Record<string, string[] | undefined>; message?: string }
  | undefined;

function emptyToNull(value?: string) {
  const v = value?.trim();
  return v ? v : null;
}

function parseDate(value?: string) {
  if (!value?.trim()) return new Date();
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

/** Initialise le plan comptable + caisses si vide. */
export async function ensureFinanceSetup() {
  await requirePermission("finance:consulter");

  const [accountCount, cashCount] = await Promise.all([
    prisma.ledgerAccount.count(),
    prisma.cashAccount.count(),
  ]);

  if (accountCount === 0) {
    await prisma.ledgerAccount.createMany({
      data: DEFAULT_LEDGER_ACCOUNTS.map((a) => ({
        code: a.code,
        name: a.name,
        type: a.type,
        description: a.description || null,
        isSystem: true,
      })),
    });
  }

  if (cashCount === 0) {
    await prisma.cashAccount.createMany({
      data: DEFAULT_CASH_ACCOUNTS.map((c) => ({
        name: c.name,
        kind: c.kind,
      })),
    });
  }
}

const ManualEntrySchema = z.object({
  date: z.string().optional(),
  label: z.string().trim().min(3, "Libellé requis."),
  notes: z.string().optional(),
  cashAccountId: z.string().optional(),
  direction: z.enum(["IN", "OUT"]),
  amount: z.coerce.number().positive("Montant invalide."),
  accountId: z.string().min(1, "Sélectionnez un compte."),
  counterAccountId: z.string().optional(),
});

/**
 * Saisie rapide : une entrée (IN) ou sortie (OUT) équilibrée automatiquement
 * contre la caisse/banque.
 */
export async function createQuickLedgerEntry(
  _prev: FinanceFormState,
  formData: FormData,
): Promise<FinanceFormState> {
  const user = await requirePermission("finance:creer");
  await ensureFinanceSetup();

  const parsed = ManualEntrySchema.safeParse({
    date: formData.get("date") || undefined,
    label: formData.get("label"),
    notes: formData.get("notes") || undefined,
    cashAccountId: formData.get("cashAccountId") || undefined,
    direction: formData.get("direction") || "OUT",
    amount: formData.get("amount"),
    accountId: formData.get("accountId"),
    counterAccountId: formData.get("counterAccountId") || undefined,
  });

  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Vérifiez la saisie.",
    };
  }

  const data = parsed.data;
  const cashAccountId = emptyToNull(data.cashAccountId);
  const cash = cashAccountId
    ? await prisma.cashAccount.findUnique({ where: { id: cashAccountId } })
    : await prisma.cashAccount.findFirst({ where: { isActive: true } });
  if (!cash) return { message: "Aucune caisse / banque configurée." };

  const counterCode =
    cash.kind === "CASH" ? "570" : cash.kind === "MOBILE" ? "572" : "521";
  const counter =
    (data.counterAccountId
      ? await prisma.ledgerAccount.findUnique({
          where: { id: data.counterAccountId },
        })
      : null) ||
    (await prisma.ledgerAccount.findUnique({ where: { code: counterCode } }));

  if (!counter) return { message: "Compte de trésorerie introuvable." };

  const account = await prisma.ledgerAccount.findUnique({
    where: { id: data.accountId },
  });
  if (!account) return { message: "Compte sélectionné introuvable." };

  const amount = Math.round(data.amount);
  const lines =
    data.direction === "IN"
      ? [
          {
            accountId: counter.id,
            debit: amount,
            credit: 0,
            label: "Encaissement",
          },
          {
            accountId: account.id,
            debit: 0,
            credit: amount,
            label: account.name,
          },
        ]
      : [
          {
            accountId: account.id,
            debit: amount,
            credit: 0,
            label: account.name,
          },
          {
            accountId: counter.id,
            debit: 0,
            credit: amount,
            label: "Décaissement",
          },
        ];

  try {
    const entry = await createManualLedgerEntry({
      date: parseDate(data.date),
      label: data.label,
      notes: emptyToNull(data.notes),
      cashAccountId: cash.id,
      createdById: user.id,
      lines,
    });

    await writeAuditLog({
      actorId: user.id,
      action: "ledger.entry.created",
      resource: "ledger_entry",
      resourceId: entry.id,
      metadata: {
        reference: entry.reference,
        direction: data.direction,
        amount,
      },
    });
  } catch (error) {
    return {
      message:
        error instanceof Error ? error.message : "Impossible d'enregistrer.",
    };
  }

  revalidatePath("/finance");
  revalidatePath("/finance/journal");
  revalidatePath("/dashboard");
  redirect("/finance/journal");
}

export async function voidLedgerEntry(entryId: string, _formData?: FormData) {
  const user = await requirePermission("finance:modifier");
  const entry = await prisma.ledgerEntry.findUnique({ where: { id: entryId } });
  if (!entry) redirect("/finance/journal");
  if (entry.source !== "MANUAL" && entry.source !== "ADJUSTMENT") {
    redirect(`/finance/journal?err=auto`);
  }

  await prisma.ledgerEntry.update({
    where: { id: entryId },
    data: { status: "VOID" },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "ledger.entry.voided",
    resource: "ledger_entry",
    resourceId: entryId,
    metadata: { reference: entry.reference },
  });

  revalidatePath("/finance");
  revalidatePath("/finance/journal");
  redirect("/finance/journal");
}

const AccountSchema = z.object({
  code: z.string().trim().min(1, "Code requis."),
  name: z.string().trim().min(2, "Nom requis."),
  type: z.enum(["ASSET", "LIABILITY", "EQUITY", "INCOME", "EXPENSE"]),
  description: z.string().optional(),
});

export async function createLedgerAccount(
  _prev: FinanceFormState,
  formData: FormData,
): Promise<FinanceFormState> {
  const user = await requirePermission("finance:modifier");
  const parsed = AccountSchema.safeParse({
    code: formData.get("code"),
    name: formData.get("name"),
    type: formData.get("type"),
    description: formData.get("description") || undefined,
  });
  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Vérifiez le compte.",
    };
  }

  try {
    const account = await prisma.ledgerAccount.create({
      data: {
        code: parsed.data.code,
        name: parsed.data.name,
        type: parsed.data.type,
        description: emptyToNull(parsed.data.description),
      },
    });
    await writeAuditLog({
      actorId: user.id,
      action: "ledger.account.created",
      resource: "ledger_account",
      resourceId: account.id,
      metadata: { code: account.code },
    });
  } catch {
    return { message: "Ce code de compte existe déjà." };
  }

  revalidatePath("/finance/plan");
  redirect("/finance/plan");
}
