import Link from "next/link";
import { Header } from "@/components/admin/header";
import { FacturationNav } from "@/components/billing/facturation-nav";
import { requirePermission } from "@/lib/auth";
import {
  formatBillingDate,
  formatXof,
  PAYMENT_METHOD_LABELS,
} from "@/lib/billing";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function RecusListPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requirePermission("paiements:consulter");
  const params = await searchParams;
  const q = params.q?.trim() || "";

  const receipts = await prisma.receipt.findMany({
    where: q
      ? {
          OR: [
            { reference: { contains: q } },
            { payment: { invoice: { reference: { contains: q } } } },
            { payment: { invoice: { client: { name: { contains: q } } } } },
          ],
        }
      : undefined,
    include: {
      payment: {
        include: {
          invoice: {
            select: {
              id: true,
              reference: true,
              client: { select: { name: true } },
            },
          },
        },
      },
    },
    orderBy: { issuedAt: "desc" },
  });

  return (
    <>
      <Header title="Reçus" subtitle="Justificatifs de paiement." />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <FacturationNav current="/facturation/recus" />
        <form className="flex flex-col gap-3 sm:flex-row">
          <input
            name="q"
            defaultValue={q}
            placeholder="Reçu, facture, client…"
            className="w-full max-w-md rounded-full border border-[var(--border)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            className="rounded-full bg-[var(--panel)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent)]"
          >
            Filtrer
          </button>
        </form>

        <div className="overflow-hidden rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(17,17,17,0.06)]">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--background)] text-xs tracking-[0.12em] text-[var(--muted)] uppercase">
              <tr>
                <th className="px-5 py-3 font-semibold">Reçu</th>
                <th className="px-5 py-3 font-semibold">Client</th>
                <th className="px-5 py-3 font-semibold">Facture</th>
                <th className="px-5 py-3 font-semibold">Montant</th>
                <th className="px-5 py-3 font-semibold">Mode</th>
                <th className="px-5 py-3 font-semibold">Date</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {receipts.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-[var(--muted)]"
                  >
                    Aucun reçu. Enregistrez un paiement sur une facture.
                  </td>
                </tr>
              ) : (
                receipts.map((receipt) => (
                  <tr
                    key={receipt.id}
                    className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-hover)]"
                  >
                    <td className="px-5 py-4 font-semibold">
                      {receipt.reference}
                    </td>
                    <td className="px-5 py-4 text-[var(--muted)]">
                      {receipt.payment.invoice.client.name}
                    </td>
                    <td className="px-5 py-4 text-[var(--muted)]">
                      {receipt.payment.invoice.reference}
                    </td>
                    <td className="px-5 py-4">
                      {formatXof(receipt.payment.amount)}
                    </td>
                    <td className="px-5 py-4 text-[var(--muted)]">
                      {PAYMENT_METHOD_LABELS[receipt.payment.method]}
                    </td>
                    <td className="px-5 py-4 text-[var(--muted)]">
                      {formatBillingDate(receipt.issuedAt)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/facturation/recus/${receipt.id}`}
                        className="inline-flex rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--surface-hover)]"
                      >
                        Voir
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
