import Link from "next/link";
import { Header } from "@/components/admin/header";
import { FinanceNav } from "@/components/finance/finance-nav";
import { MegaCard, cardTone } from "@/components/ui/mega-card";
import { ensureFinanceSetup, voidLedgerEntry } from "@/app/actions/finance";
import { requirePermission } from "@/lib/auth";
import {
  formatFinanceDate,
  LEDGER_ENTRY_SOURCE_LABELS,
  LEDGER_ENTRY_STATUS_LABELS,
} from "@/lib/finance";
import { formatMoney } from "@/lib/money";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function FinanceJournalPage({
  searchParams,
}: {
  searchParams: Promise<{ err?: string }>;
}) {
  const user = await requirePermission("finance:consulter");
  await ensureFinanceSetup();
  const params = await searchParams;

  const entries = await prisma.ledgerEntry.findMany({
    take: 100,
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    include: {
      cashAccount: { select: { name: true } },
      lines: {
        include: {
          account: { select: { code: true, name: true } },
        },
        orderBy: { position: "asc" },
      },
    },
  });

  const canVoid = user.permissions.includes("finance:modifier");
  const canCreate = user.permissions.includes("finance:creer");

  return (
    <>
      <Header
        title="Journal comptable"
        subtitle="Toutes les écritures — manuelles et automatiques."
      />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <FinanceNav current="/finance/journal" />
          {canCreate ? (
            <Link
              href="/finance/saisie"
              className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-center text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              Nouvelle saisie
            </Link>
          ) : null}
        </div>

        {params.err === "auto" ? (
          <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Les écritures automatiques (paiements factures) ne peuvent pas être
            annulées ici.
          </p>
        ) : null}

        <MegaCard as="section" tone={cardTone(0)}>
          {entries.length === 0 ? (
            <p className="mega-card-muted px-5 py-10 text-center text-sm">
              Aucune écriture pour le moment.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border)]">
              {entries.map((entry) => {
                const total = entry.lines.reduce((s, l) => s + l.debit, 0);
                const voidable =
                  canVoid &&
                  entry.status === "POSTED" &&
                  (entry.source === "MANUAL" || entry.source === "ADJUSTMENT");
                return (
                  <article key={entry.id} className="px-5 py-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold">{entry.label}</p>
                        <p className="mega-card-muted mt-1 text-xs">
                          {entry.reference} · {formatFinanceDate(entry.date)} ·{" "}
                          {LEDGER_ENTRY_SOURCE_LABELS[entry.source]} ·{" "}
                          {LEDGER_ENTRY_STATUS_LABELS[entry.status]}
                          {entry.cashAccount
                            ? ` · ${entry.cashAccount.name}`
                            : ""}
                        </p>
                        {entry.notes ? (
                          <p className="mega-card-muted mt-1 text-sm">
                            {entry.notes}
                          </p>
                        ) : null}
                      </div>
                      <div className="flex items-center gap-3">
                        <p className="text-base font-extrabold tabular-nums">
                          {formatMoney(total)}
                        </p>
                        {voidable ? (
                          <form action={voidLedgerEntry.bind(null, entry.id)}>
                            <button
                              type="submit"
                              className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                            >
                              Annuler
                            </button>
                          </form>
                        ) : null}
                      </div>
                    </div>
                    <table className="mt-3 w-full text-sm">
                      <thead>
                        <tr className="mega-card-muted text-left text-xs uppercase tracking-wide">
                          <th className="pb-1 font-semibold">Compte</th>
                          <th className="pb-1 text-right font-semibold">
                            Débit
                          </th>
                          <th className="pb-1 text-right font-semibold">
                            Crédit
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {entry.lines.map((line) => (
                          <tr key={line.id}>
                            <td className="py-1 pr-2">
                              <span className="font-medium">
                                {line.account.code}
                              </span>{" "}
                              <span className="mega-card-muted">
                                {line.account.name}
                              </span>
                              {line.label ? (
                                <span className="mega-card-muted">
                                  {" "}
                                  — {line.label}
                                </span>
                              ) : null}
                            </td>
                            <td className="py-1 text-right tabular-nums">
                              {line.debit > 0 ? formatMoney(line.debit) : "—"}
                            </td>
                            <td className="py-1 text-right tabular-nums">
                              {line.credit > 0 ? formatMoney(line.credit) : "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </article>
                );
              })}
            </div>
          )}
        </MegaCard>
      </div>
    </>
  );
}
