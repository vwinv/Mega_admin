import Link from "next/link";
import { Header } from "@/components/admin/header";
import { NewClientModal } from "@/components/clients/new-client-modal";
import { requirePermission } from "@/lib/auth";
import {
  CLIENT_STATUS_LABELS,
  CLIENT_TYPE_LABELS,
} from "@/lib/clients";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string; status?: string }>;
}) {
  const user = await requirePermission("clients:consulter");
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const type = params.type || "";
  const status = params.status || "";

  const clients = await prisma.client.findMany({
    where: {
      AND: [
        q
          ? {
              OR: [
                { name: { contains: q } },
                { legalName: { contains: q } },
                { email: { contains: q } },
                { city: { contains: q } },
                { phone: { contains: q } },
              ],
            }
          : {},
        type ? { type: type as "COMPANY" | "INDIVIDUAL" } : {},
        status
          ? { status: status as "ACTIVE" | "INACTIVE" | "ARCHIVED" }
          : {},
      ],
    },
    include: {
      contacts: { where: { isPrimary: true }, take: 1 },
      _count: { select: { contacts: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  const canCreate = user.permissions.includes("clients:creer");

  return (
    <>
      <Header
        title="Clients"
        subtitle="Référentiel clients et partenaires MEGA."
      />

      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <form className="flex flex-1 flex-col gap-3 sm:flex-row">
            <input
              name="q"
              defaultValue={q}
              placeholder="Rechercher un client…"
              className="w-full max-w-md rounded-full border border-[var(--border)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
            <select
              name="type"
              defaultValue={type}
              className="rounded-full border border-[var(--border)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            >
              <option value="">Tous les types</option>
              {Object.entries(CLIENT_TYPE_LABELS).map(([value, label]) => (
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
              {Object.entries(CLIENT_STATUS_LABELS).map(([value, label]) => (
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

          {canCreate ? <NewClientModal /> : null}
        </div>

        <div className="overflow-hidden rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(17,17,17,0.06)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--background)] text-[var(--muted)]">
              <tr>
                <th className="px-5 py-3 font-medium">Client</th>
                <th className="px-5 py-3 font-medium">Type</th>
                <th className="px-5 py-3 font-medium">Contact</th>
                <th className="px-5 py-3 font-medium">Ville</th>
                <th className="px-5 py-3 font-medium">Statut</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {clients.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-[var(--muted)]"
                  >
                    Aucun client trouvé.
                    {canCreate ? (
                      <>
                        {" "}
                        <NewClientModal
                          triggerLabel="Créer le premier"
                          triggerVariant="link"
                        />
                      </>
                    ) : null}
                  </td>
                </tr>
              ) : (
                clients.map((client) => {
                  const primary = client.contacts[0];
                  return (
                    <tr
                      key={client.id}
                      className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-hover)]/50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[var(--ink)]">
                          {client.name}
                        </p>
                        {client.email ? (
                          <p className="mt-0.5 text-xs text-[var(--muted)]">
                            {client.email}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-5 py-4 text-[var(--muted)]">
                        {CLIENT_TYPE_LABELS[client.type]}
                      </td>
                      <td className="px-5 py-4 text-[var(--muted)]">
                        {primary
                          ? `${primary.firstName} ${primary.lastName}`
                          : "—"}
                        <p className="text-xs">
                          {client._count.contacts} contact
                          {client._count.contacts > 1 ? "s" : ""}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-[var(--muted)]">
                        {client.city || "—"}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={client.status} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/clients/${client.id}`}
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

function StatusBadge({ status }: { status: keyof typeof CLIENT_STATUS_LABELS }) {
  const styles =
    status === "ACTIVE"
      ? "bg-emerald-50 text-emerald-700"
      : status === "INACTIVE"
        ? "bg-amber-50 text-amber-800"
        : "bg-stone-100 text-stone-600";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles}`}
    >
      {CLIENT_STATUS_LABELS[status]}
    </span>
  );
}
