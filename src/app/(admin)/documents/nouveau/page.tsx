import Link from "next/link";
import { Header } from "@/components/admin/header";
import { DocumentsNav } from "@/components/documents/documents-nav";
import { GedUploadForm } from "@/components/documents/ged-upload-form";
import { MegaCard, cardTone } from "@/components/ui/mega-card";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function NouveauDocumentPage() {
  await requirePermission("documents:creer");

  const [clients, contracts] = await Promise.all([
    prisma.client.findMany({
      where: { status: "ACTIVE" },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.contract.findMany({
      orderBy: { updatedAt: "desc" },
      take: 50,
      select: { id: true, reference: true, title: true },
    }),
  ]);

  return (
    <>
      <Header
        title="Déposer un document"
        subtitle="PDF, images, Word ou Excel — 15 Mo max."
      />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <DocumentsNav current="/documents" />
        <Link
          href="/documents"
          className="inline-flex text-sm font-semibold text-[var(--accent)]"
        >
          ← Bibliothèque
        </Link>
        <MegaCard as="section" tone={cardTone(0)} className="p-6">
          <GedUploadForm
            clients={clients}
            contracts={contracts.map((c) => ({
              id: c.id,
              name: `${c.reference} — ${c.title}`,
            }))}
          />
        </MegaCard>
      </div>
    </>
  );
}
