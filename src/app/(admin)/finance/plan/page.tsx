import { Header } from "@/components/admin/header";
import { FinanceNav } from "@/components/finance/finance-nav";
import { LedgerAccountForm } from "@/components/finance/ledger-account-form";
import { MegaCard, cardTone } from "@/components/ui/mega-card";
import { ensureFinanceSetup } from "@/app/actions/finance";
import { requirePermission } from "@/lib/auth";
import {
  accountBalance,
  LEDGER_ACCOUNT_TYPE_LABELS,
  type LedgerAccountTypeKey,
} from "@/lib/finance";
import { formatMoney } from "@/lib/money";
import { prisma } from "@/lib/prisma";

export const instant = false;

const TYPE_ORDER: LedgerAccountTypeKey[] = [
  "ASSET",
  "LIABILITY",
  "EQUITY",
  "INCOME",
  "EXPENSE",
];

export default async function FinancePlanPage() {
  const user = await requirePermission("finance:consulter");
  await ensureFinanceSetup();

  const [accounts, postedLines] = await Promise.all([
    prisma.ledgerAccount.findMany({
      where: { isActive: true },
      orderBy: { code: "asc" },
    }),
    prisma.ledgerLine.findMany({
      where: { entry: { status: "POSTED" } },
      select: { accountId: true, debit: true, credit: true },
    }),
  ]);

  const totals = new Map<string, { debit: number; credit: number }>();
  for (const line of postedLines) {
    const cur = totals.get(line.accountId) || { debit: 0, credit: 0 };
    cur.debit += line.debit;
    cur.credit += line.credit;
    totals.set(line.accountId, cur);
  }

  const canModify = user.permissions.includes("finance:modifier");

  return (
    <>
      <Header
        title="Plan comptable"
        subtitle="Comptes utilisés pour les écritures (norme simplifiée PME)."
      />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <FinanceNav current="/finance/plan" />

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-4">
            {TYPE_ORDER.map((type, index) => {
              const rows = accounts.filter((a) => a.type === type);
              if (rows.length === 0) return null;
              return (
                <MegaCard key={type} as="section" tone={cardTone(index)}>
                  <div className="mega-card-rule border-b px-5 py-4">
                    <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
                      {LEDGER_ACCOUNT_TYPE_LABELS[type]}
                    </p>
                  </div>
                  <ul>
                    {rows.map((account) => {
                      const t = totals.get(account.id) || {
                        debit: 0,
                        credit: 0,
                      };
                      const bal = accountBalance(
                        account.type as LedgerAccountTypeKey,
                        t.debit,
                        t.credit,
                      );
                      return (
                        <li
                          key={account.id}
                          className="mega-card-rule flex items-center justify-between gap-3 border-b px-5 py-3.5 last:border-0"
                        >
                          <div>
                            <p className="font-semibold">
                              <span className="tabular-nums text-[var(--accent)]">
                                {account.code}
                              </span>{" "}
                              {account.name}
                            </p>
                            {account.description ? (
                              <p className="mega-card-muted text-xs">
                                {account.description}
                              </p>
                            ) : null}
                          </div>
                          <p className="shrink-0 text-sm font-extrabold tabular-nums">
                            {formatMoney(bal)}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                </MegaCard>
              );
            })}
          </div>

          {canModify ? (
            <MegaCard as="section" tone={cardTone(0)} className="h-fit p-6">
              <p className="mega-card-muted mb-4 text-xs font-semibold tracking-[0.18em] uppercase">
                Nouveau compte
              </p>
              <LedgerAccountForm />
            </MegaCard>
          ) : null}
        </div>
      </div>
    </>
  );
}
