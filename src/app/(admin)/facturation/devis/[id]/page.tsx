import Link from "next/link";
import { notFound } from "next/navigation";
import {
  createQuoteAcceptanceLink,
  deleteQuote,
  markQuotePhysicallyAccepted,
} from "@/app/actions/billing";
import { Header } from "@/components/admin/header";
import { BillingDocument } from "@/components/billing/billing-document";
import { PrintButton } from "@/components/billing/print-button";
import { SharePanel } from "@/components/billing/share-panel";
import { MegaCard } from "@/components/ui/mega-card";
import { requirePermission } from "@/lib/auth";
import {
  formatBillingDate,
  QUOTE_ACCEPTANCE_LABELS,
  QUOTE_STATUS_LABELS,
} from "@/lib/billing";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function DevisDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lien?: string }>;
}) {
  const user = await requirePermission("devis:consulter");
  const { id } = await params;
  const query = await searchParams;

  const quote = await prisma.quote.findUnique({
    where: { id },
    include: {
      client: true,
      lines: { orderBy: { position: "asc" } },
      contract: { select: { id: true, reference: true, status: true } },
      invoices: {
        select: { id: true, reference: true },
        orderBy: { createdAt: "asc" },
        take: 3,
      },
    },
  });
  if (!quote) notFound();

  const canEdit = user.permissions.includes("devis:modifier");
  const canModifyContent =
    canEdit &&
    !quote.signedAt &&
    !quote.contract &&
    quote.status !== "ACCEPTED" &&
    quote.status !== "CONVERTED";
  const canDelete =
    user.permissions.includes("devis:supprimer") &&
    quote.status !== "CONVERTED" &&
    !quote.signedAt;
  const isAccepted = Boolean(quote.signedAt);

  return (
    <>
      <Header
        title={quote.reference}
        subtitle={`${QUOTE_STATUS_LABELS[quote.status]} · ${quote.client.name}`}
      />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <div className="flex flex-wrap gap-3 print:hidden">
          <Link
            href="/facturation/devis"
            className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium hover:bg-[var(--surface-hover)]"
          >
            ← Retour
          </Link>
          <PrintButton
            fileName={`devis - ${quote.title} - ${quote.client.name}`}
          />
          {canModifyContent ? (
            <Link
              href={`/facturation/devis/${quote.id}/edit`}
              className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              Modifier
            </Link>
          ) : null}
          {quote.contract ? (
            <Link
              href={`/contrats/${quote.contract.id}`}
              className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              Contrat {quote.contract.reference}
            </Link>
          ) : null}
          {quote.invoices.map((invoice) => (
            <Link
              key={invoice.id}
              href={`/facturation/factures/${invoice.id}`}
              className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold hover:bg-[var(--surface-hover)]"
            >
              Facture {invoice.reference}
            </Link>
          ))}
          {canDelete ? (
            <form action={deleteQuote.bind(null, quote.id)}>
              <button
                type="submit"
                className="rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                Supprimer
              </button>
            </form>
          ) : null}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.45fr_0.85fr]">
          <div className="print-document rounded-[1.75rem] bg-white p-6 shadow-[0_8px_30px_rgba(17,17,17,0.06)] sm:p-8">
            <BillingDocument
              doc={{
                kind: "quote",
                reference: quote.reference,
                title: quote.title,
                issueDate: quote.issueDate,
                clientName: quote.client.name,
                applyTax: quote.applyTax,
                taxRate: quote.taxRate,
                applyDiscount: quote.applyDiscount,
                discountAmount: quote.discountAmount,
                subtotal: quote.subtotal,
                taxAmount: quote.taxAmount,
                total: quote.total,
                paymentTerms: quote.paymentTerms,
                lines: quote.lines,
                clientSignerName: quote.clientSignerName,
                signedAt: quote.signedAt,
                signatureMethod: quote.signatureMethod,
              }}
            />
          </div>

          <aside className="space-y-6 print:hidden">
            <MegaCard as="section" className="p-6">
              <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
                Bon pour accord
              </p>
              <p className="mt-2 text-sm">
                {QUOTE_ACCEPTANCE_LABELS[quote.signatureMethod]}
              </p>
              {quote.signedAt ? (
                <p className="mega-card-muted mt-1 text-sm">
                  Le {formatBillingDate(quote.signedAt)}
                  {quote.clientSignerName
                    ? ` — ${quote.clientSignerName}`
                    : ""}
                </p>
              ) : (
                <p className="mega-card-muted mt-2 text-sm">
                  Envoyez le lien au client, ou notifiez un accord physique. Le
                  contrat est généré automatiquement ensuite.
                </p>
              )}

              {!isAccepted && canEdit ? (
                <div className="mt-4 space-y-3">
                  {query.lien === "1" ? (
                    <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                      Lien de bon pour accord prêt.
                    </p>
                  ) : null}
                  {quote.signingToken ? (
                    <SharePanel
                      kind="quote-sign"
                      token={quote.signingToken}
                      clientEmail={quote.client.email}
                      clientPhone={quote.client.phone}
                      reference={quote.reference}
                      title={quote.title}
                    />
                  ) : null}
                  <form action={createQuoteAcceptanceLink.bind(null, quote.id)}>
                    <button
                      type="submit"
                      className="w-full rounded-full border border-[var(--border)] px-4 py-2.5 text-sm font-semibold hover:bg-[var(--surface-hover)]"
                    >
                      {quote.signingToken
                        ? "Régénérer le lien"
                        : "Créer le lien de bon pour accord"}
                    </button>
                  </form>
                  <form
                    action={markQuotePhysicallyAccepted.bind(null, quote.id)}
                  >
                    <button
                      type="submit"
                      className="w-full rounded-full bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
                    >
                      Notifier accord physique
                    </button>
                  </form>
                </div>
              ) : null}

              {isAccepted && quote.contract ? (
                <div className="mt-4 space-y-2">
                  <p className="mega-card-muted text-sm">
                    Contrat généré — signature côté contrat.
                  </p>
                  <Link
                    href={
                      quote.contract.status === "SIGNED"
                        ? `/contrats/${quote.contract.id}`
                        : `/contrats/${quote.contract.id}/edit`
                    }
                    className="inline-flex w-full items-center justify-center rounded-full bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    {quote.contract.status === "SIGNED"
                      ? `Ouvrir ${quote.contract.reference}`
                      : `Générer ${quote.contract.reference}`}
                  </Link>
                </div>
              ) : null}
            </MegaCard>
          </aside>
        </div>
      </div>
    </>
  );
}
