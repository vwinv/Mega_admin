import Link from "next/link";
import { Header } from "@/components/admin/header";
import { DocumentsNav } from "@/components/documents/documents-nav";
import { MegaCard, cardTone } from "@/components/ui/mega-card";
import { requirePermission } from "@/lib/auth";
import { formatGedDate } from "@/lib/documents";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function DocumentsMetierPage() {
  await requirePermission("documents:consulter");

  const [quotes, invoices, contracts] = await Promise.all([
    prisma.quote.findMany({
      take: 30,
      orderBy: { updatedAt: "desc" },
      include: { client: { select: { name: true } } },
    }),
    prisma.invoice.findMany({
      take: 30,
      orderBy: { updatedAt: "desc" },
      include: { client: { select: { name: true } } },
    }),
    prisma.contract.findMany({
      take: 30,
      orderBy: { updatedAt: "desc" },
      include: { client: { select: { name: true } } },
    }),
  ]);

  return (
    <>
      <Header
        title="Documents métier"
        subtitle="Devis, factures et contrats générés dans MEGA Central."
      />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <DocumentsNav current="/documents/metier" />

        <div className="grid gap-6 lg:grid-cols-3">
          <Catalog
            title="Devis"
            rows={quotes.map((q) => ({
              id: q.id,
              href: `/facturation/devis/${q.id}`,
              primary: q.reference,
              secondary: `${q.client.name} · ${q.title}`,
              meta: formatGedDate(q.updatedAt),
            }))}
          />
          <Catalog
            title="Factures"
            rows={invoices.map((inv) => ({
              id: inv.id,
              href: `/facturation/factures/${inv.id}`,
              primary: inv.reference,
              secondary: `${inv.client.name} · ${inv.title}`,
              meta: formatGedDate(inv.updatedAt),
            }))}
          />
          <Catalog
            title="Contrats"
            rows={contracts.map((c) => ({
              id: c.id,
              href: `/contrats/${c.id}`,
              primary: c.reference,
              secondary: `${c.client?.name || "—"} · ${c.title}`,
              meta: formatGedDate(c.updatedAt),
            }))}
          />
        </div>
      </div>
    </>
  );
}

function Catalog({
  title,
  rows,
}: {
  title: string;
  rows: Array<{
    id: string;
    href: string;
    primary: string;
    secondary: string;
    meta: string;
  }>;
}) {
  return (
    <MegaCard as="section" tone={cardTone(0)}>
      <div className="mega-card-rule border-b px-5 py-4">
        <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
          {title}
        </p>
      </div>
      {rows.length === 0 ? (
        <p className="mega-card-muted px-5 py-8 text-sm">Aucun document.</p>
      ) : (
        <ul>
          {rows.map((row) => (
            <li
              key={row.id}
              className="mega-card-rule border-b px-5 py-3 last:border-0"
            >
              <Link href={row.href} className="block hover:opacity-80">
                <p className="font-semibold">{row.primary}</p>
                <p className="mega-card-muted text-sm">{row.secondary}</p>
                <p className="mega-card-muted text-xs">{row.meta}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </MegaCard>
  );
}
