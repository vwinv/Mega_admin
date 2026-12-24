import Link from "next/link";
import { notFound } from "next/navigation";
import {
  deleteInvoice,
  ensureInvoiceShareLink,
} from "@/app/actions/billing";
import { Header } from "@/components/admin/header";
import { BillingDocument } from "@/components/billing/billing-document";
import { PaymentForm } from "@/components/billing/payment-form";
import { PrintButton } from "@/components/billing/print-button";
import { SharePanel } from "@/components/billing/share-panel";
import { requirePermission } from "@/lib/auth";
import {
  formatBillingDate,
  formatXof,
  INVOICE_STATUS_LABELS,
  invoiceRemaining,
  PAYMENT_METHOD_LABELS,
} from "@/lib/billing";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function FactureDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePermission("factures:consulter");
  const { id } = await params;
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: {
      client: true,
      quote: { select: { id: true, reference: true } },
      previousInvoice: { select: { id: true, reference: true } },
      nextInvoices: { select: { id: true, reference: true }, take: 1 },
      lines: { orderBy: { position: "asc" } },
      payments: {
        orderBy: { paidAt: "desc" },
        include: { receipt: true },
      },
    },
  });
  if (!invoice) notFound();

  const remaining = invoiceRemaining(invoice.total, invoice.amountPaid);
  const canPay =
    user.permissions.includes("paiements:creer") &&
    remaining > 0 &&
    invoice.status !== "CANCELLED" &&
    invoice.status !== "SUPERSEDED";
  const canDelete =
    user.permissions.includes("factures:supprimer") &&
    invoice.payments.length === 0 &&
    invoice.nextInvoices.length === 0;
  const canShare = user.permissions.includes("factures:modifier");

  return (
    <>
      <Header
        title={invoice.reference}
        subtitle={`${INVOICE_STATUS_LABELS[invoice.status]} · ${invoice.client.name}`}
      />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <div className="flex flex-wrap gap-3 print:hidden">
          <Link
            href="/facturation/factures"
            className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium hover:bg-[var(--surface-hover)]"
          >
            ← Retour
          </Link>
          <PrintButton
            fileName={`facture - ${invoice.title} - ${invoice.client.name}`}
          />
          {invoice.quote ? (
            <Link
              href={`/facturation/devis/${invoice.quote.id}`}
              className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold hover:bg-[var(--surface-hover)]"
            >
              Devis {invoice.quote.reference}
            </Link>
          ) : null}
          {invoice.previousInvoice ? (
            <Link
              href={`/facturation/factures/${invoice.previousInvoice.id}`}
              className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold hover:bg-[var(--surface-hover)]"
            >
              Facture précédente {invoice.previousInvoice.reference}
            </Link>
          ) : null}
          {invoice.nextInvoices[0] ? (
            <Link
              href={`/facturation/factures/${invoice.nextInvoices[0].id}`}
              className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold hover:bg-[var(--surface-hover)]"
            >
              Reconduite → {invoice.nextInvoices[0].reference}
            </Link>
          ) : null}
          {canDelete ? (
            <form action={deleteInvoice.bind(null, invoice.id)}>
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
                kind: "invoice",
                reference: invoice.reference,
                title: invoice.title,
                issueDate: invoice.issueDate,
                clientName: invoice.client.name,
                applyTax: invoice.applyTax,
                taxRate: invoice.taxRate,
                applyDiscount: invoice.applyDiscount,
                discountAmount: invoice.discountAmount,
                subtotal: invoice.subtotal,
                taxAmount: invoice.taxAmount,
                linesTotal: invoice.linesTotal,
                carriedBalance: invoice.carriedBalance,
                previousInvoiceReference: invoice.previousInvoice?.reference,
                total: invoice.total,
                paymentTerms: invoice.paymentTerms,
                lines: invoice.lines,
                clientSignerName: invoice.clientSignerName,
                clientSignatureData: invoice.clientSignatureData,
                signedAt: invoice.signedAt,
                signatureMethod: invoice.signatureMethod,
              }}
            />
          </div>

          <aside className="space-y-6 print:hidden">
            <section className="rounded-[1.75rem] bg-white p-6 shadow-[0_8px_30px_rgba(17,17,17,0.06)]">
              <p className="text-xs font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
                Solde
              </p>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[var(--muted)]">Total</dt>
                  <dd className="font-semibold">{formatXof(invoice.total)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--muted)]">Payé</dt>
                  <dd className="font-semibold">
                    {formatXof(invoice.amountPaid)}
                  </dd>
                </div>
                <div className="flex justify-between text-base">
                  <dt className="font-semibold">Reste à payer</dt>
                  <dd className="font-extrabold">{formatXof(remaining)}</dd>
                </div>
              </dl>
            </section>

            {canShare ? (
              <section className="rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(17,17,17,0.06)] p-6">
                <p className="text-xs font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
                  Envoyer la facture
                </p>
                <div className="mt-4">
                <SharePanel
                  kind="invoice"
                  token={invoice.shareToken}
                  clientEmail={invoice.client.email}
                  clientPhone={invoice.client.phone}
                  reference={invoice.reference}
                  title={invoice.title}
                  ensureAction={ensureInvoiceShareLink.bind(null, invoice.id)}
                />
                </div>
              </section>
            ) : null}

            {canPay ? (
              <section className="rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(17,17,17,0.06)] p-6">
                <p className="text-xs font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
                  Enregistrer une tranche
                </p>
                <div className="mt-4">
                  <PaymentForm invoiceId={invoice.id} remaining={remaining} />
                </div>
              </section>
            ) : null}

            <section className="rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(17,17,17,0.06)] p-6">
              <p className="text-xs font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
                Paiements &amp; reçus
              </p>
              {invoice.payments.length === 0 ? (
                <p className="mt-3 text-sm text-[var(--muted)]">
                  Aucun paiement enregistré.
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {invoice.payments.map((payment) => (
                    <li
                      key={payment.id}
                      className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-3 text-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold">
                            {formatXof(payment.amount)}
                          </p>
                          <p className="text-[var(--muted)]">
                            {PAYMENT_METHOD_LABELS[payment.method]} ·{" "}
                            {formatBillingDate(payment.paidAt)}
                          </p>
                          {payment.receipt ? (
                            <p className="mt-1 text-xs text-[var(--muted)]">
                              Reçu {payment.receipt.reference}
                            </p>
                          ) : null}
                        </div>
                        {payment.receipt ? (
                          <Link
                            href={`/facturation/recus/${payment.receipt.id}`}
                            className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold hover:bg-white"
                          >
                            Voir
                          </Link>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </aside>
        </div>
      </div>
    </>
  );
}
