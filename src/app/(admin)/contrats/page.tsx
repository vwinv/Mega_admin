import Link from "next/link";
import { Header } from "@/components/admin/header";
import { NewContractModal } from "@/components/contracts/new-contract-modal";
import { requirePermission } from "@/lib/auth";
import {
  CONTRACT_STATUS_LABELS,
  CONTRACT_TYPE_LABELS,
  formatAmountXof,
  formatContractDate,
} from "@/lib/contracts";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function ContratsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    type?: string;
    status?: string;
  }>;
}) {
  const user = await requirePermission("contrats:consulter");
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const type = params.type || "";
  const status = params.status || "";

  const [contracts, clients, referrers] = await Promise.all([
    prisma.contract.findMany({
      where: {
        AND: [
          q
            ? {
                OR: [
                  { reference: { contains: q } },
                  { title: { contains: q } },
                  { partyName: { contains: q } },
                  { objectDescription: { contains: q } },
                ],
              }
            : {},
          type
            ? {
                type: type as
                  | "SERVICE"
                  | "REFERRAL"
                  | "MAINTENANCE"
                  | "EMPLOYMENT",
              }
            : {},
          status
            ? {
                status: status as
                  | "DRAFT"
                  | "ACTIVE"
                  | "SIGNED"
                  | "EXPIRED"
                  | "TERMINATED",
              }
            : {},
        ],
      },
      include: {
        client: { select: { id: true, name: true } },
        referrer: { select: { id: true, name: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.client.findMany({
      where: { status: "ACTIVE" },
      orderBy: { name: "asc" },
      include: {
        contacts: { where: { isPrimary: true }, take: 1 },
      },
    }),
    prisma.referrer.findMany({
      where: { status: "ACTIVE" },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const canCreate = user.permissions.includes("contrats:creer");

  return (
    <>
      <Header
        title="Contrats"
        subtitle="Prestations, maintenance, apporteurs d'affaires et travail."
      />

      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <form className="flex flex-1 flex-col gap-3 sm:flex-row">
            <input
              name="q"
              defaultValue={q}
              placeholder="Référence, titre, client…"
              className="w-full max-w-md rounded-full border border-[var(--border)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
            <select
              name="type"
              defaultValue={type}
              className="rounded-full border border-[var(--border)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            >
              <option value="">Tous les types</option>
              {Object.entries(CONTRACT_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <select
              name="status"
              defaultValue={status}
              className="rounded-full border border-[var(--border)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            >
              <option value="">Tous les statuts</option>
              {Object.entries(CONTRACT_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-full bg-[var(--panel)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent)]"
            >
              Filtrer
            </button>
          </form>

          {canCreate ? (
            <NewContractModal clients={clients} referrers={referrers} />
          ) : null}
        </div>

        <div className="overflow-hidden rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(17,17,17,0.06)]">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--background)] text-xs tracking-[0.12em] text-[var(--muted)] uppercase">
              <tr>
                <th className="px-5 py-3 font-semibold">Référence</th>
                <th className="px-5 py-3 font-semibold">Titre</th>
                <th className="px-5 py-3 font-semibold">Type</th>
                <th className="px-5 py-3 font-semibold">Partie</th>
                <th className="px-5 py-3 font-semibold">Montant</th>
                <th className="px-5 py-3 font-semibold">Échéance</th>
                <th className="px-5 py-3 font-semibold">Statut</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {contracts.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-10 text-center text-[var(--muted)]"
                  >
                    Aucun contrat.
                    {canCreate ? (
                      <>
                        {" "}
                        <NewContractModal
                          clients={clients}
                          referrers={referrers}
                          triggerLabel="Créer le premier"
                          triggerVariant="link"
                        />
                      </>
                    ) : null}
                  </td>
                </tr>
              ) : (
                contracts.map((contract) => (
                  <tr
                    key={contract.id}
                    className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-hover)]"
                  >
                    <td className="px-5 py-4 font-semibold text-[var(--ink)]">
                      {contract.reference}
                    </td>
                    <td className="px-5 py-4 text-[var(--ink)]">
                      {contract.title}
                    </td>
                    <td className="px-5 py-4 text-[var(--muted)]">
                      {CONTRACT_TYPE_LABELS[contract.type]}
                    </td>
                    <td className="px-5 py-4 text-[var(--muted)]">
                      {contract.client?.name ||
                        contract.referrer?.name ||
                        contract.partyName ||
                        "—"}
                    </td>
                    <td className="px-5 py-4 text-[var(--ink)]">
                      {formatAmountXof(contract.amount)}
                    </td>
                    <td className="px-5 py-4 text-[var(--muted)]">
                      {formatContractDate(contract.endDate)}
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-[var(--background)] px-3 py-1 text-xs font-semibold text-[var(--ink)]">
                        {CONTRACT_STATUS_LABELS[contract.status]}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/contrats/${contract.id}`}
                        className="inline-flex rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-hover)]"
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
