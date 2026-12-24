import { Header } from "@/components/admin/header";
import { FinanceNav } from "@/components/finance/finance-nav";
import { QuickEntryForm } from "@/components/finance/quick-entry-form";
import { MegaCard, cardTone } from "@/components/ui/mega-card";
import { ensureFinanceSetup } from "@/app/actions/finance";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function FinanceSaisiePage() {
  await requirePermission("finance:creer");
  await ensureFinanceSetup();

  const [accounts, cashAccounts] = await Promise.all([
    prisma.ledgerAccount.findMany({
      where: { isActive: true },
      orderBy: { code: "asc" },
      select: { id: true, code: true, name: true, type: true },
    }),
    prisma.cashAccount.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, kind: true },
    }),
  ]);

  const incomeAccounts = accounts.filter((a) => a.type === "INCOME");
  const expenseAccounts = accounts.filter((a) => a.type === "EXPENSE");

  return (
    <>
      <Header
        title="Saisie rapide"
        subtitle="Enregistrer une entrée ou une sortie — l’écriture est équilibrée automatiquement."
      />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <FinanceNav current="/finance/saisie" />

        <MegaCard as="section" tone={cardTone(0)} className="p-6">
          <p className="mega-card-muted mb-5 text-sm">
            Une entrée débite la caisse/banque et crédite un compte de produit.
            Une sortie débite une charge et crédite la caisse/banque.
          </p>
          <QuickEntryForm
            incomeAccounts={incomeAccounts}
            expenseAccounts={expenseAccounts}
            cashAccounts={cashAccounts}
          />
        </MegaCard>
      </div>
    </>
  );
}
