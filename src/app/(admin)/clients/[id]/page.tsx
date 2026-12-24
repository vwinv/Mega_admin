import Link from "next/link";
import { notFound } from "next/navigation";
import { addClientContact, deleteClient } from "@/app/actions/clients";
import { Header } from "@/components/admin/header";
import { requirePermission } from "@/lib/auth";
import {
  CLIENT_STATUS_LABELS,
  CLIENT_TYPE_LABELS,
} from "@/lib/clients";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePermission("clients:consulter");
  const { id } = await params;

  const client = await prisma.client.findUnique({
    where: { id },
    include: {
      contacts: { orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }] },
    },
  });

  if (!client) notFound();

  const canEdit = user.permissions.includes("clients:modifier");
  const canDelete = user.permissions.includes("clients:supprimer");
  const addContact = addClientContact.bind(null, client.id);
  const removeClient = deleteClient.bind(null, client.id);

  return (
    <>
      <Header
        title={client.name}
        subtitle={`${CLIENT_TYPE_LABELS[client.type]} · ${CLIENT_STATUS_LABELS[client.status]}`}
      />

      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <div className="flex flex-wrap gap-3">
          <Link
            href="/clients"
            className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium hover:bg-[var(--surface-hover)]"
          >
            ← Retour
          </Link>
          {canEdit ? (
            <Link
              href={`/clients/${client.id}/edit`}
              className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              Modifier
            </Link>
          ) : null}
          {canDelete ? (
            <form action={removeClient}>
              <button
                type="submit"
                className="rounded-full border border-red-200 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
              >
                Supprimer
              </button>
            </form>
          ) : null}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(17,17,17,0.06)] p-6">
            <p className="text-xs font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
              Fiche client
            </p>
            <dl className="mt-4 space-y-3 text-sm">
              <Row label="Raison sociale" value={client.legalName} />
              <Row label="Email" value={client.email} />
              <Row label="Téléphone" value={client.phone} />
              <Row label="Site web" value={client.website} />
              <Row label="NINEA / RCCM" value={client.taxId} />
              <Row label="Adresse" value={client.address} />
              <Row
                label="Ville / Pays"
                value={[client.city, client.country].filter(Boolean).join(", ")}
              />
              <Row label="Notes" value={client.notes} />
            </dl>
          </section>

          <section className="rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(17,17,17,0.06)] p-6">
            <p className="text-xs font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
              Contacts ({client.contacts.length})
            </p>
            <ul className="mt-4 space-y-3">
              {client.contacts.length === 0 ? (
                <li className="text-sm text-[var(--muted)]">Aucun contact.</li>
              ) : (
                client.contacts.map((c) => (
                  <li
                    key={c.id}
                    className="border-b border-[var(--border)] pb-3 last:border-0 last:pb-0"
                  >
                    <p className="font-semibold text-[var(--ink)]">
                      {c.firstName} {c.lastName}
                      {c.isPrimary ? (
                        <span className="ml-2 text-[10px] font-semibold tracking-wide text-[var(--accent)] uppercase">
                          Principal
                        </span>
                      ) : null}
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      {[c.role, c.email, c.phone].filter(Boolean).join(" · ") ||
                        "—"}
                    </p>
                  </li>
                ))
              )}
            </ul>

            {canEdit ? (
              <form action={addContact} className="mt-6 space-y-3 border-t border-[var(--border)] pt-5">
                <p className="text-sm font-semibold text-[var(--ink)]">
                  Ajouter un contact
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    name="firstName"
                    required
                    placeholder="Prénom"
                    className="rounded-full border border-[var(--border)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                  />
                  <input
                    name="lastName"
                    required
                    placeholder="Nom"
                    className="rounded-full border border-[var(--border)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                  />
                  <input
                    name="email"
                    type="email"
                    placeholder="Email"
                    className="rounded-full border border-[var(--border)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                  />
                  <input
                    name="phone"
                    placeholder="Téléphone"
                    className="rounded-full border border-[var(--border)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                  />
                  <input
                    name="role"
                    placeholder="Rôle"
                    className="rounded-full border border-[var(--border)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                  />
                  <label className="flex items-center gap-2 text-sm text-[var(--muted)]">
                    <input type="checkbox" name="isPrimary" />
                    Contact principal
                  </label>
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-[var(--panel)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent)]"
                >
                  Ajouter
                </button>
              </form>
            ) : null}
          </section>
        </div>
      </div>
    </>
  );
}

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex gap-4">
      <dt className="w-32 shrink-0 text-[var(--muted)]">{label}</dt>
      <dd className="font-medium text-[var(--ink)]">{value || "—"}</dd>
    </div>
  );
}
