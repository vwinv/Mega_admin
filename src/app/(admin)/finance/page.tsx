import Link from "next/link";
import { Header } from "@/components/admin/header";
import { FinanceNav } from "@/components/finance/finance-nav";
import {
  MegaCard,
  cardTone,
  type MegaCardTone,
} from "@/components/ui/mega-card";
import { ensureFinanceSetup } from "@/app/actions/finance";
import { requirePermission } from "@/lib/auth";
import {
  accountBalance,
  CASH_ACCOUNT_KIND_LABELS,
  formatFinanceDate,
  LEDGER_ENTRY_SOURCE_LABELS,
  type LedgerAccountTypeKey,
} from "@/lib/finance";
import { formatMoney } from "@/lib/money";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function FinancePage() {
  const user = await requirePermission("finance:consulter");
  await ensureFinanceSetup();

  const [accounts, cashAccounts, recentEntries, postedLines] =
    await Promise.all([
      prisma.ledgerAccount.findMany({
        where: { isActive: true },
        orderBy: { code: "asc" },
      }),
      prisma.cashAccount.findMany({
        where: { isActive: true },
        orderBy: { name: "asc" },
      }),
      prisma.ledgerEntry.findMany({
        take: 8,
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
        include: {
          cashAccount: { select: { name: true } },
          lines: {
            include: { account: { select: { code: true, name: true } } },
            orderBy: { position: "asc" },
          },
        },
      }),
      prisma.ledgerLine.findMany({
        where: { entry: { status: "POSTED" } },
        include: {
          account: { select: { id: true, code: true, type: true } },
        },
      }),
    ]);

  const totalsByAccount = new Map<
    string,
    { debit: number; credit: number; type: LedgerAccountTypeKey }
  >();
  for (const line of postedLines) {
    const cur = totalsByAccount.get(line.accountId) || {
      debit: 0,
      credit: 0,
      type: line.account.type as LedgerAccountTypeKey,
    };
    cur.debit += line.debit;
    cur.credit += line.credit;
    totalsByAccount.set(line.accountId, cur);
  }

  let incomeTotal = 0;
  let expenseTotal = 0;
  let treasuryTotal = 0;
  for (const [accountId, t] of totalsByAccount) {
    const bal = accountBalance(t.type, t.debit, t.credit);
    if (t.type === "INCOME") incomeTotal += bal;
    if (t.type === "EXPENSE") expenseTotal += bal;
    const account = accounts.find((a) => a.id === accountId);
    if (account && ["521", "570", "572"].includes(account.code)) {
      treasuryTotal += bal;
    }
  }

  const cashBalances = cashAccounts.map((cash) => {
    const code =
      cash.kind === "CASH" ? "570" : cash.kind === "MOBILE" ? "572" : "521";
    const account = accounts.find((a) => a.code === code);
    const t = account ? totalsByAccount.get(account.id) : undefined;
    const movement = t
      ? accountBalance(t.type, t.debit, t.credit)
      : 0;
    return {
      id: cash.id,
      name: cash.name,
      kind: cash.kind,
      balance: cash.openingBalance + movement,
    };
  });

  const canCreate = user.permissions.includes("finance:creer");
  const result = incomeTotal - expenseTotal;

  return (
    <>
      <Header
        title="Finance"
        subtitle="Comptabilité en partie double — entrées, sorties et trésorerie."
      />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <FinanceNav current="/finance" />
          {canCreate ? (
            <Link
              href="/finance/saisie"
              className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-center text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              Nouvelle saisie
            </Link>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat
            label="Trésorerie"
            value={formatMoney(treasuryTotal)}
            tone={cardTone(0)}
          />
          <Stat
            label="Produits (entrées)"
            value={formatMoney(incomeTotal)}
            tone={cardTone(1)}
          />
          <Stat
            label="Charges (sorties)"
            value={formatMoney(expenseTotal)}
            tone={cardTone(2)}
          />
          <Stat
            label="Résultat"
            value={formatMoney(result)}
            tone={cardTone(3)}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <MegaCard as="section" tone={cardTone(0)}>
            <div className="mega-card-rule border-b px-5 py-4">
              <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
                Caisses & banques
              </p>
            </div>
            {cashBalances.length === 0 ? (
              <p className="mega-card-muted px-5 py-8 text-sm">
                Aucune caisse configurée.
              </p>
            ) : (
              <ul>
                {cashBalances.map((c) => (
                  <li
                    key={c.id}
                    className="mega-card-rule flex items-center justify-between gap-3 border-b px-5 py-4 last:border-0"
                  >
                    <div>
                      <p className="font-semibold">{c.name}</p>
                      <p className="mega-card-muted text-sm">
                        {CASH_ACCOUNT_KIND_LABELS[c.kind]}
                      </p>
                    </div>
                    <p className="text-sm font-extrabold tabular-nums">
                      {formatMoney(c.balance)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </MegaCard>

          <MegaCard as="section" tone={cardTone(1)}>
            <div className="mega-card-rule flex items-center justify-between border-b px-5 py-4">
              <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
                Dernières écritures
              </p>
              <Link
                href="/finance/journal"
                className="text-sm font-semibold text-[var(--accent)]"
              >
                Journal
              </Link>
            </div>
            {recentEntries.length === 0 ? (
              <p className="mega-card-muted px-5 py-8 text-sm">
                Aucune écriture. Les paiements factures et saisies manuelles
                apparaîtront ici.
              </p>
            ) : (
              <ul>
                {recentEntries.map((entry) => {
                  const amount = entry.lines.reduce((s, l) => s + l.debit, 0);
                  return (
                    <li
                      key={entry.id}
                      className="mega-card-rule flex items-center justify-between gap-3 border-b px-5 py-4 last:border-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{entry.label}</p>
                        <p className="mega-card-muted text-xs">
                          {entry.reference} · {formatFinanceDate(entry.date)} ·{" "}
                          {LEDGER_ENTRY_SOURCE_LABELS[entry.source]}
                          {entry.status === "VOID" ? " · Annulé" : ""}
                        </p>
                      </div>
                      <p className="shrink-0 text-sm font-extrabold tabular-nums">
                        {formatMoney(amount)}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </MegaCard>
        </div>
      </div>
    </>
  );
}

function Stat({
  label,
  value,
  tone = "white",
}: {
  label: string;
  value: string;
  tone?: MegaCardTone;
}) {
  return (
    <MegaCard tone={tone} className="p-5">
      <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
        {label}
      </p>
      <p className="mt-2 text-2xl font-extrabold tracking-tight tabular-nums">
        {value}
      </p>
    </MegaCard>
  );
}
