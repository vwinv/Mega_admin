import Link from "next/link";
import { Header } from "@/components/admin/header";
import { NewReferrerModal } from "@/components/referrers/new-referrer-modal";
import { requirePermission } from "@/lib/auth";
import { formatAmountXof } from "@/lib/contracts";
import { REFERRER_STATUS_LABELS } from "@/lib/referrers";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function ApporteursPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const user = await requirePermission("apporteurs:consulter");
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const status = params.status || "";

  const referrers = await prisma.referrer.findMany({
    where: {
      AND: [
        q
          ? {
              OR: [
                { name: { contains: q } },
                { legalName: { contains: q } },
                { email: { contains: q } },
                { phone: { contains: q } },
                { city: { contains: q } },
              ],
            }
          : {},
        status
          ? { status: status as "ACTIVE" | "INACTIVE" | "ARCHIVED" }
          : {},
      ],
    },
    include: {
      contracts: {
        where: { type: "SERVICE" },
        select: { amount: true },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  const canCreate = user.permissions.includes("apporteurs:creer");

  return (
    <>
      <Header
        title="Apporteurs d'affaires"
        subtitle="Contacts, commissions et revenus générés."
      />

      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <form className="flex flex-1 flex-col gap-3 sm:flex-row">
            <input
              name="q"
              defaultValue={q}
              placeholder="Rechercher un apporteur…"
              className="w-full max-w-md rounded-full border border-[var(--border)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
            <select
              name="status"
              defaultValue={status}
              className="rounded-full border border-[var(--border)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            >
              <option value="">Tous les statuts</option>
              {Object.entries(REFERRER_STATUS_LABELS).map(([value, label]) => (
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
          {canCreate ? <NewReferrerModal /> : null}
        </div>

        <div className="overflow-hidden rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(17,17,17,0.06)]">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--background)] text-xs tracking-[0.12em] text-[var(--muted)] uppercase">
              <tr>
                <th className="px-5 py-3 font-semibold">Nom</th>
                <th className="px-5 py-3 font-semibold">Contact</th>
                <th className="px-5 py-3 font-semibold">Commission</th>
                <th className="px-5 py-3 font-semibold">CA généré</th>
                <th className="px-5 py-3 font-semibold">Statut</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {referrers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-[var(--muted)]"
                  >
                    Aucun apporteur.
                    {canCreate ? (
                      <>
                        {" "}
                        <NewReferrerModal
                          triggerLabel="Créer le premier"
                          triggerVariant="link"
                        />
                      </>
                    ) : null}
                  </td>
                </tr>
              ) : (
                referrers.map((referrer) => {
                  const revenue = referrer.contracts.reduce(
                    (sum, c) => sum + (c.amount || 0),
                    0,
                  );
                  return (
                    <tr
                      key={referrer.id}
                      className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-hover)]"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[var(--ink)]">
                          {referrer.name}
                        </p>
                        {referrer.city ? (
                          <p className="text-xs text-[var(--muted)]">
                            {referrer.city}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-5 py-4 text-[var(--muted)]">
                        <div>{referrer.email || "—"}</div>
                        <div className="text-xs">{referrer.phone || ""}</div>
                      </td>
                      <td className="px-5 py-4 text-[var(--ink)]">
                        {referrer.commissionRate != null
                          ? `${referrer.commissionRate} %`
                          : "—"}
                      </td>
                      <td className="px-5 py-4 font-semibold text-[var(--ink)]">
                        {formatAmountXof(revenue)}
                      </td>
                      <td className="px-5 py-4">
                        <span className="rounded-full bg-[var(--background)] px-3 py-1 text-xs font-semibold text-[var(--ink)]">
                          {REFERRER_STATUS_LABELS[referrer.status]}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/apporteurs/${referrer.id}`}
                          className="inline-flex rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-hover)]"
                        >
                          Voir
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
