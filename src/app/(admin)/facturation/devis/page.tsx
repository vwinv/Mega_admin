import Link from "next/link";
import { Header } from "@/components/admin/header";
import { FacturationNav } from "@/components/billing/facturation-nav";
import { NewDocumentModal } from "@/components/billing/new-document-modal";
import { requirePermission } from "@/lib/auth";
import {
  formatBillingDate,
  formatXof,
  QUOTE_STATUS_LABELS,
} from "@/lib/billing";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function DevisListPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const user = await requirePermission("devis:consulter");
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const status = params.status || "";

  const [quotes, clients] = await Promise.all([
    prisma.quote.findMany({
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
                  | "ACCEPTED"
                  | "REJECTED"
                  | "EXPIRED"
                  | "CONVERTED",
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
  ]);

  const canCreate = user.permissions.includes("devis:creer");

  return (
    <>
      <Header title="Devis" subtitle="Propositions commerciales." />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <FacturationNav current="/facturation/devis" />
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
              {Object.entries(QUOTE_STATUS_LABELS).map(([value, label]) => (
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
              kind="quote"
              clients={clients}
              triggerLabel="Nouveau devis"
            />
          ) : null}
        </div>

        <div className="overflow-hidden rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(17,17,17,0.06)]">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--background)] text-xs tracking-[0.12em] text-[var(--muted)] uppercase">
              <tr>
                <th className="px-5 py-3 font-semibold">Référence</th>
                <th className="px-5 py-3 font-semibold">Client</th>
                <th className="px-5 py-3 font-semibold">Date</th>
                <th className="px-5 py-3 font-semibold">Total</th>
                <th className="px-5 py-3 font-semibold">Statut</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {quotes.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-[var(--muted)]"
                  >
                    Aucun devis.
                    {canCreate ? (
                      <>
                        {" "}
                        <NewDocumentModal
                          kind="quote"
                          clients={clients}
                          triggerLabel="Créer le premier"
                          triggerVariant="link"
                        />
                      </>
                    ) : null}
                  </td>
                </tr>
              ) : (
                quotes.map((quote) => (
                  <tr
                    key={quote.id}
                    className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-hover)]"
                  >
                    <td className="px-5 py-4 font-semibold">{quote.reference}</td>
                    <td className="px-5 py-4 text-[var(--muted)]">
                      {quote.client.name}
                    </td>
                    <td className="px-5 py-4 text-[var(--muted)]">
                      {formatBillingDate(quote.issueDate)}
                    </td>
                    <td className="px-5 py-4">{formatXof(quote.total)}</td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-[var(--background)] px-3 py-1 text-xs font-semibold">
                        {QUOTE_STATUS_LABELS[quote.status]}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/facturation/devis/${quote.id}`}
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
