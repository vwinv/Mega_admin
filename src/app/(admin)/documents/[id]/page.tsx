import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteGedDocument } from "@/app/actions/documents";
import { Header } from "@/components/admin/header";
import { DocumentsNav } from "@/components/documents/documents-nav";
import { GedMetaForm } from "@/components/documents/ged-meta-form";
import { GedVersionForm } from "@/components/documents/ged-version-form";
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

export default async function DocumentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePermission("documents:consulter");
  const { id } = await params;

  const [document, clients, contracts] = await Promise.all([
    prisma.gedDocument.findUnique({
      where: { id },
      include: {
        client: { select: { id: true, name: true } },
        contract: { select: { id: true, reference: true } },
        versions: { orderBy: { version: "desc" } },
      },
    }),
    prisma.client.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.contract.findMany({
      orderBy: { updatedAt: "desc" },
      take: 80,
      select: { id: true, reference: true, title: true },
    }),
  ]);
  if (!document) notFound();

  const latest = document.versions[0];
  const canEdit = user.permissions.includes("documents:modifier");
  const canDelete = user.permissions.includes("documents:supprimer");
  const previewable =
    latest &&
    (latest.mimeType === "application/pdf" ||
      latest.mimeType.startsWith("image/"));

  return (
    <>
      <Header
        title={document.title}
        subtitle={`${GED_CATEGORY_LABELS[document.category as GedCategoryKey]} · ${GED_STATUS_LABELS[document.status as GedStatusKey]}`}
      />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <DocumentsNav current="/documents" />
          <Link
            href="/documents"
            className="text-sm font-semibold text-[var(--accent)]"
          >
            ← Bibliothèque
          </Link>
        </div>

        <div className="flex flex-wrap gap-2">
          {latest ? (
            <>
              <a
                href={`/api/documents/${document.id}/file`}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                Ouvrir
              </a>
              <a
                href={`/api/documents/${document.id}/file?download=1`}
                className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold hover:bg-[var(--surface-hover)]"
              >
                Télécharger
              </a>
            </>
          ) : null}
          {document.client ? (
            <Link
              href={`/clients/${document.client.id}`}
              className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold hover:bg-[var(--surface-hover)]"
            >
              Client {document.client.name}
            </Link>
          ) : null}
          {document.contract ? (
            <Link
              href={`/contrats/${document.contract.id}`}
              className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold hover:bg-[var(--surface-hover)]"
            >
              Contrat {document.contract.reference}
            </Link>
          ) : null}
          {canDelete ? (
            <form action={deleteGedDocument.bind(null, document.id)}>
              <button
                type="submit"
                className="rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                Supprimer
              </button>
            </form>
          ) : null}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.3fr_0.9fr]">
          <MegaCard as="section" tone={cardTone(0)} className="overflow-hidden">
            {previewable && latest ? (
              latest.mimeType.startsWith("image/") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/api/documents/${document.id}/file`}
                  alt={document.title}
                  className="max-h-[70vh] w-full object-contain bg-[var(--background)]"
                />
              ) : (
                <iframe
                  title={document.title}
                  src={`/api/documents/${document.id}/file`}
                  className="h-[70vh] w-full bg-white"
                />
              )
            ) : (
              <p className="mega-card-muted px-6 py-16 text-center text-sm">
                Aperçu indisponible pour ce type de fichier.
              </p>
            )}
          </MegaCard>

          <div className="space-y-6">
            <MegaCard as="section" tone={cardTone(1)} className="p-6">
              <p className="mega-card-muted mb-4 text-xs font-semibold tracking-[0.18em] uppercase">
                Métadonnées
              </p>
              {canEdit ? (
                <GedMetaForm
                  documentId={document.id}
                  clients={clients}
                  contracts={contracts.map((c) => ({
                    id: c.id,
                    name: `${c.reference} — ${c.title}`,
                  }))}
                  initial={document}
                />
              ) : (
                <p className="text-sm">{document.description || "—"}</p>
              )}
            </MegaCard>

            <MegaCard as="section" tone={cardTone(0)}>
              <div className="mega-card-rule border-b px-5 py-4">
                <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
                  Versions
                </p>
              </div>
              <ul>
                {document.versions.map((version) => (
                  <li
                    key={version.id}
                    className="mega-card-rule flex items-center justify-between gap-3 border-b px-5 py-3 last:border-0"
                  >
                    <div>
                      <p className="text-sm font-semibold">
                        v{version.version} · {version.fileName}
                      </p>
                      <p className="mega-card-muted text-xs">
                        {formatFileSize(version.sizeBytes)} ·{" "}
                        {formatGedDate(version.createdAt)}
                      </p>
                    </div>
                    <a
                      href={`/api/documents/${document.id}/file?v=${version.version}&download=1`}
                      className="text-xs font-semibold text-[var(--accent)]"
                    >
                      Télécharger
                    </a>
                  </li>
                ))}
              </ul>
              {canEdit ? (
                <div className="border-t border-[var(--border)] px-5 py-4">
                  <GedVersionForm documentId={document.id} />
                </div>
              ) : null}
            </MegaCard>
          </div>
        </div>
      </div>
    </>
  );
}
