import Link from "next/link";
import { Header } from "@/components/admin/header";
import { DocumentsNav } from "@/components/documents/documents-nav";
import { MegaCard, cardTone } from "@/components/ui/mega-card";
import { requirePermission } from "@/lib/auth";
import {
  formatFileSize,
  formatGedDate,
  GED_CATEGORY_LABELS,
  GED_STATUS_LABELS,
  type GedCategoryKey,
  type GedStatusKey,
} from "@/lib/documents";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; status?: string }>;
}) {
  const user = await requirePermission("documents:consulter");
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const category = params.category || "";
  const status = params.status || "ACTIVE";

  const documents = await prisma.gedDocument.findMany({
    where: {
      AND: [
        q
          ? {
              OR: [
                { title: { contains: q } },
                { tags: { contains: q } },
                { description: { contains: q } },
              ],
            }
          : {},
        category && category in GED_CATEGORY_LABELS
          ? { category: category as GedCategoryKey }
          : {},
        status && status in GED_STATUS_LABELS
          ? { status: status as GedStatusKey }
          : {},
      ],
    },
    include: {
      client: { select: { name: true } },
      versions: { orderBy: { version: "desc" }, take: 1 },
    },
    orderBy: { updatedAt: "desc" },
    take: 100,
  });

  const canCreate = user.permissions.includes("documents:creer");

  return (
    <>
      <Header
        title="Documents"
        subtitle="Bibliothèque GED — dépôt, versions et classement."
      />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <DocumentsNav current="/documents" />
          {canCreate ? (
            <Link
              href="/documents/nouveau"
              className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-center text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              Déposer un document
            </Link>
          ) : null}
        </div>

        <form className="flex flex-col gap-3 sm:flex-row">
          <input
            name="q"
            defaultValue={q}
            placeholder="Rechercher…"
            className="w-full max-w-md rounded-full border border-[var(--border)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
          <select
            name="category"
            defaultValue={category}
            className="rounded-full border border-[var(--border)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          >
            <option value="">Toutes catégories</option>
            {Object.entries(GED_CATEGORY_LABELS).map(([value, label]) => (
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
            <option value="">Tous statuts</option>
            {Object.entries(GED_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-semibold hover:bg-[var(--surface-hover)]"
          >
            Filtrer
          </button>
        </form>

        <MegaCard as="section" tone={cardTone(0)}>
          {documents.length === 0 ? (
            <p className="mega-card-muted px-5 py-10 text-center text-sm">
              Aucun document dans la bibliothèque.
            </p>
          ) : (
            <ul>
              {documents.map((doc) => {
                const latest = doc.versions[0];
                return (
                  <li
                    key={doc.id}
                    className="mega-card-rule flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4 last:border-0"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold">{doc.title}</p>
                      <p className="mega-card-muted text-sm">
                        {GED_CATEGORY_LABELS[doc.category as GedCategoryKey]}
                        {doc.client ? ` · ${doc.client.name}` : ""}
                        {latest
                          ? ` · v${latest.version} · ${formatFileSize(latest.sizeBytes)}`
                          : ""}
                      </p>
                      <p className="mega-card-muted text-xs">
                        {GED_STATUS_LABELS[doc.status as GedStatusKey]} ·{" "}
                        {formatGedDate(doc.updatedAt)}
                      </p>
                    </div>
                    <Link
                      href={`/documents/${doc.id}`}
                      className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--surface-hover)]"
                    >
                      Ouvrir
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </MegaCard>
      </div>
    </>
  );
}
