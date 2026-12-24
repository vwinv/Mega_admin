import Link from "next/link";
import { Header } from "@/components/admin/header";
import { FacturationNav } from "@/components/billing/facturation-nav";
import { NewDocumentModal } from "@/components/billing/new-document-modal";
import {
  MegaCard,
  cardTone,
  type MegaCardTone,
} from "@/components/ui/mega-card";
import { requirePermission } from "@/lib/auth";
import {
  formatBillingDate,
  formatXof,
  INVOICE_STATUS_LABELS,
  QUOTE_STATUS_LABELS,
} from "@/lib/billing";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function FacturationPage() {
  const user = await requirePermission("factures:consulter");

  const [
    quotes,
    invoices,
    receipts,
    clients,
    unpaidInvoices,
    quoteCount,
    invoiceCount,
    paidSum,
  ] = await Promise.all([
      prisma.quote.findMany({
        take: 5,
        orderBy: { updatedAt: "desc" },
        include: { client: { select: { name: true } } },
      }),
      prisma.invoice.findMany({
        take: 5,
        orderBy: { updatedAt: "desc" },
        include: { client: { select: { name: true } } },
      }),
      prisma.receipt.findMany({
        take: 5,
        orderBy: { issuedAt: "desc" },
        include: {
          payment: {
            include: {
              invoice: {
                select: { reference: true, client: { select: { name: true } } },
              },
            },
          },
        },
      }),
      prisma.client.findMany({
        where: { status: "ACTIVE" },
        orderBy: { name: "asc" },
        select: { id: true, name: true },
      }),
      prisma.invoice.findMany({
        where: {
          status: { in: ["SENT", "PARTIALLY_PAID", "OVERDUE", "DRAFT"] },
          NOT: { status: "SUPERSEDED" },
        },
        select: {
          id: true,
          reference: true,
          clientId: true,
          total: true,
          amountPaid: true,
        },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.quote.count(),
      prisma.invoice.count(),
      prisma.payment.aggregate({ _sum: { amount: true } }),
    ]);

  const canCreateQuote = user.permissions.includes("devis:creer");
  const canCreateInvoice = user.permissions.includes("factures:creer");

  return (
    <>
      <Header
        title="Facturation"
        subtitle="Devis, factures, paiements et reçus."
      />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <FacturationNav current="/facturation" />
          <div className="flex flex-wrap gap-2">
            {canCreateQuote ? (
              <NewDocumentModal
                kind="quote"
                clients={clients}
                triggerLabel="Nouveau devis"
              />
            ) : null}
            {canCreateInvoice ? (
              <NewDocumentModal
                kind="invoice"
                clients={clients}
                previousInvoices={unpaidInvoices}
                triggerLabel="Nouvelle facture"
              />
            ) : null}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Stat label="Devis" value={String(quoteCount)} tone={cardTone(0)} />
          <Stat
            label="Factures"
            value={String(invoiceCount)}
            tone={cardTone(1)}
          />
          <Stat
            label="Paiements encaissés"
            value={formatXof(paidSum._sum.amount || 0)}
            tone={cardTone(2)}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <RecentCard
            title="Derniers devis"
            href="/facturation/devis"
            empty="Aucun devis."
            tone={cardTone(0)}
            rows={quotes.map((q) => ({
              id: q.id,
              href: `/facturation/devis/${q.id}`,
              primary: q.reference,
              secondary: q.client.name,
              meta: `${QUOTE_STATUS_LABELS[q.status]} · ${formatXof(q.total)}`,
            }))}
          />
          <RecentCard
            title="Dernières factures"
            href="/facturation/factures"
            empty="Aucune facture."
            tone={cardTone(1)}
            rows={invoices.map((inv) => ({
              id: inv.id,
              href: `/facturation/factures/${inv.id}`,
              primary: inv.reference,
              secondary: inv.client.name,
              meta: `${INVOICE_STATUS_LABELS[inv.status]} · ${formatXof(inv.total)}`,
            }))}
          />
        </div>

        <RecentCard
          title="Derniers reçus"
          href="/facturation/recus"
          empty="Aucun reçu."
          tone={cardTone(2)}
          rows={receipts.map((r) => ({
            id: r.id,
            href: `/facturation/recus/${r.id}`,
            primary: r.reference,
            secondary: r.payment.invoice.client.name,
            meta: `${r.payment.invoice.reference} · ${formatXof(r.payment.amount)} · ${formatBillingDate(r.issuedAt)}`,
          }))}
        />
      </div>
    </>
  );
}

function Stat({
  label,
  value,
  tone = "white",
}: {
  label: string;
  value: string;
  tone?: MegaCardTone;
}) {
  return (
    <MegaCard tone={tone} className="p-5">
      <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
        {label}
      </p>
      <p className="mt-2 text-2xl font-extrabold tracking-tight">{value}</p>
    </MegaCard>
  );
}

function RecentCard({
  title,
  href,
  empty,
  rows,
  tone = "white",
}: {
  title: string;
  href: string;
  empty: string;
  tone?: MegaCardTone;
  rows: Array<{
    id: string;
    href: string;
    primary: string;
    secondary: string;
    meta: string;
  }>;
}) {
  return (
    <MegaCard as="section" tone={tone}>
      <div className="mega-card-rule flex items-center justify-between border-b px-5 py-4">
        <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
          {title}
        </p>
        <Link
          href={href}
          className="text-sm font-semibold text-[var(--accent)]"
        >
          Tout voir
        </Link>
      </div>
      {rows.length === 0 ? (
        <p className="mega-card-muted px-5 py-8 text-sm">{empty}</p>
      ) : (
        <ul>
          {rows.map((row) => (
            <li
              key={row.id}
              className="mega-card-rule flex items-center justify-between gap-3 border-b px-5 py-4 last:border-0"
            >
              <div>
                <p className="font-semibold">{row.primary}</p>
                <p className="mega-card-muted text-sm">{row.secondary}</p>
                <p className="mega-card-muted text-xs">{row.meta}</p>
              </div>
              <Link
                href={row.href}
                className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--surface-hover)]"
              >
                Voir
              </Link>
            </li>
          ))}
        </ul>
      )}
    </MegaCard>
  );
}
