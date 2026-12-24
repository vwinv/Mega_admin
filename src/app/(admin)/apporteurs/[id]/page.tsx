import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteReferrer } from "@/app/actions/referrers";
import { Header } from "@/components/admin/header";
import { requirePermission } from "@/lib/auth";
import {
  CONTRACT_STATUS_LABELS,
  CONTRACT_TYPE_LABELS,
  formatAmountXof,
  formatContractDate,
} from "@/lib/contracts";
import { REFERRER_STATUS_LABELS } from "@/lib/referrers";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function ApporteurDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePermission("apporteurs:consulter");
  const { id } = await params;

  const referrer = await prisma.referrer.findUnique({
    where: { id },
    include: {
      contracts: {
        orderBy: { updatedAt: "desc" },
        include: { client: { select: { id: true, name: true } } },
      },
    },
  });
  if (!referrer) notFound();

  const canEdit = user.permissions.includes("apporteurs:modifier");
  const canDelete = user.permissions.includes("apporteurs:supprimer");

  const serviceRevenue = referrer.contracts
    .filter((c) => c.type === "SERVICE")
    .reduce((sum, c) => sum + (c.amount || 0), 0);

  return (
    <>
      <Header
        title={referrer.name}
        subtitle={`${REFERRER_STATUS_LABELS[referrer.status]}${
          referrer.commissionRate != null
            ? ` · Commission ${referrer.commissionRate} %`
            : ""
        }`}
      />

      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/apporteurs"
            className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-hover)]"
          >
            ← Retour
          </Link>
          {canEdit ? (
            <Link
              href={`/apporteurs/${referrer.id}/edit`}
              className="rounded-full bg-[var(--panel)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent)]"
            >
              Modifier
            </Link>
          ) : null}
          {canDelete ? (
            <form
              action={async () => {
                "use server";
                await deleteReferrer(referrer.id);
              }}
            >
              <button
                type="submit"
                className="rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                Supprimer
              </button>
            </form>
          ) : null}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <section className="rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(17,17,17,0.06)] p-6 lg:col-span-2">
            <p className="text-xs font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
              Contact
            </p>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <Item label="Email" value={referrer.email} />
              <Item label="Téléphone" value={referrer.phone} />
              <Item label="Raison sociale" value={referrer.legalName} />
              <Item label="NINEA / RCCM" value={referrer.taxId} />
              <Item label="Adresse" value={referrer.address} />
              <Item
                label="Ville"
                value={[referrer.city, referrer.country]
                  .filter(Boolean)
                  .join(", ")}
              />
            </dl>
            {referrer.notes ? (
              <p className="mt-5 whitespace-pre-wrap text-sm text-[var(--muted)]">
                {referrer.notes}
              </p>
            ) : null}
          </section>

          <section className="rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(17,17,17,0.06)] p-6">
            <p className="text-xs font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
              Revenus générés
            </p>
            <p className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--ink)]">
              {formatAmountXof(serviceRevenue)}
            </p>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Somme des contrats de prestation liés à cet apporteur.
            </p>
          </section>
        </div>

        <section className="overflow-hidden rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(17,17,17,0.06)]">
          <div className="border-b border-[var(--border)] px-5 py-4">
            <p className="text-xs font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
              Contrats liés
            </p>
          </div>
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--background)] text-xs tracking-[0.12em] text-[var(--muted)] uppercase">
              <tr>
                <th className="px-5 py-3 font-semibold">Référence</th>
                <th className="px-5 py-3 font-semibold">Type</th>
                <th className="px-5 py-3 font-semibold">Client</th>
                <th className="px-5 py-3 font-semibold">Montant</th>
                <th className="px-5 py-3 font-semibold">Échéance</th>
                <th className="px-5 py-3 font-semibold">Statut</th>
              </tr>
            </thead>
            <tbody>
              {referrer.contracts.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-8 text-center text-[var(--muted)]"
                  >
                    Aucun contrat lié.
                  </td>
                </tr>
              ) : (
                referrer.contracts.map((contract) => (
                  <tr
                    key={contract.id}
                    className="border-b border-[var(--border)] last:border-0"
                  >
                    <td className="px-5 py-4">
                      <Link
                        href={`/contrats/${contract.id}`}
                        className="font-semibold text-[var(--accent)]"
                      >
                        {contract.reference}
                      </Link>
                    </td>
                    <td className="px-5 py-4 text-[var(--muted)]">
                      {CONTRACT_TYPE_LABELS[contract.type]}
                    </td>
                    <td className="px-5 py-4 text-[var(--muted)]">
                      {contract.client?.name || "—"}
                    </td>
                    <td className="px-5 py-4">
                      {formatAmountXof(contract.amount)}
                    </td>
                    <td className="px-5 py-4 text-[var(--muted)]">
                      {formatContractDate(contract.endDate)}
                    </td>
                    <td className="px-5 py-4">
                      {CONTRACT_STATUS_LABELS[contract.status]}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}

function Item({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <dt className="text-xs font-semibold tracking-[0.14em] text-[var(--muted)] uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm text-[var(--ink)]">{value || "—"}</dd>
    </div>
  );
}
