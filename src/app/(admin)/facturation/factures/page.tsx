import Link from "next/link";
import { Header } from "@/components/admin/header";
import { FacturationNav } from "@/components/billing/facturation-nav";
import { NewDocumentModal } from "@/components/billing/new-document-modal";
import { requirePermission } from "@/lib/auth";
import {
  formatBillingDate,
  formatXof,
  INVOICE_STATUS_LABELS,
} from "@/lib/billing";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function FacturesListPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const user = await requirePermission("factures:consulter");
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const status = params.status || "";

  const [invoices, clients, unpaidInvoices] = await Promise.all([
    prisma.invoice.findMany({
      where: {
        AND: [
          q
            ? {
                OR: [
                  { reference: { contains: q } },
                  { title: { contains: q } },
                  { client: { name: { contains: q } } },
                ],
              }
            : {},
          status
            ? {
                status: status as
                  | "DRAFT"
                  | "SENT"
                  | "PARTIALLY_PAID"
                  | "PAID"
                  | "OVERDUE"
                  | "CANCELLED"
                  | "SUPERSEDED",
              }
            : {},
        ],
      },
      include: { client: { select: { name: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.client.findMany({
      where: { status: "ACTIVE" },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.invoice.findMany({
      where: {
        status: { in: ["DRAFT", "SENT", "PARTIALLY_PAID", "OVERDUE"] },
      },
      select: {
        id: true,
        reference: true,
        clientId: true,
        total: true,
        amountPaid: true,
      },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  const canCreate = user.permissions.includes("factures:creer");

  return (
    <>
      <Header title="Factures" subtitle="Facturation clients." />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <FacturationNav current="/facturation/factures" />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <form className="flex flex-1 flex-col gap-3 sm:flex-row">
            <input
              name="q"
              defaultValue={q}
              placeholder="Référence, client…"
              className="w-full max-w-md rounded-full border border-[var(--border)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
            <select
              name="status"
              defaultValue={status}
              className="rounded-full border border-[var(--border)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            >
              <option value="">Tous les statuts</option>
              {Object.entries(INVOICE_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-full bg-[var(--panel)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent)]"
            >
              Filtrer
            </button>
          </form>
          {canCreate ? (
            <NewDocumentModal
              kind="invoice"
              clients={clients}
              previousInvoices={unpaidInvoices}
              triggerLabel="Nouvelle facture"
            />
          ) : null}
        </div>

        <div className="overflow-hidden rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(17,17,17,0.06)]">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--background)] text-xs tracking-[0.12em] text-[var(--muted)] uppercase">
              <tr>
                <th className="px-5 py-3 font-semibold">Référence</th>
                <th className="px-5 py-3 font-semibold">Client</th>
                <th className="px-5 py-3 font-semibold">Échéance</th>
                <th className="px-5 py-3 font-semibold">Total</th>
                <th className="px-5 py-3 font-semibold">Payé</th>
                <th className="px-5 py-3 font-semibold">Statut</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-[var(--muted)]"
                  >
                    Aucune facture.
                    {canCreate ? (
                      <>
                        {" "}
                        <NewDocumentModal
                          kind="invoice"
                          clients={clients}
                          previousInvoices={unpaidInvoices}
                          triggerLabel="Créer la première"
                          triggerVariant="link"
                        />
                      </>
                    ) : null}
                  </td>
                </tr>
              ) : (
                invoices.map((invoice) => (
                  <tr
                    key={invoice.id}
                    className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-hover)]"
                  >
                    <td className="px-5 py-4 font-semibold">
                      {invoice.reference}
                    </td>
                    <td className="px-5 py-4 text-[var(--muted)]">
                      {invoice.client.name}
                    </td>
                    <td className="px-5 py-4 text-[var(--muted)]">
                      {formatBillingDate(invoice.dueDate)}
                    </td>
                    <td className="px-5 py-4">{formatXof(invoice.total)}</td>
                    <td className="px-5 py-4 text-[var(--muted)]">
                      {formatXof(invoice.amountPaid)}
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-[var(--background)] px-3 py-1 text-xs font-semibold">
                        {INVOICE_STATUS_LABELS[invoice.status]}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/facturation/factures/${invoice.id}`}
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
