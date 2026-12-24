import { notFound } from "next/navigation";
import { BillingDocument } from "@/components/billing/billing-document";
import { PrintButton } from "@/components/billing/print-button";
import { QuoteAcceptForm } from "@/components/billing/quote-accept-form";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function SignDevisPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const quote = await prisma.quote.findFirst({
    where: { signingToken: token },
    include: {
      client: true,
      lines: { orderBy: { position: "asc" } },
    },
  });
  if (!quote) notFound();

  const expired =
    quote.signingTokenExpiresAt != null &&
    quote.signingTokenExpiresAt.getTime() < Date.now() &&
    !quote.signedAt;

  return (
    <main className="min-h-screen bg-[#f7f4f0] px-4 py-10">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex justify-end print:hidden">
          <PrintButton
            fileName={`devis - ${quote.title} - ${quote.client.name}`}
          />
        </div>
        <div className="print-document rounded-[1.75rem] bg-white p-6 shadow-[0_8px_30px_rgba(17,17,17,0.06)] sm:p-10">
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

        {quote.signedAt ? (
          <p className="rounded-[1.75rem] border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-900">
            Ce devis a déjà reçu un bon pour accord.
          </p>
        ) : expired ? (
          <p className="rounded-[1.75rem] border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            Lien expiré. Demandez un nouveau lien à MEGA.
          </p>
        ) : (
          <section className="rounded-[1.75rem] bg-white p-6 shadow-[0_8px_30px_rgba(17,17,17,0.06)] print:hidden">
            <p className="mb-4 text-xs font-semibold tracking-[0.18em] text-stone-500 uppercase">
              Validation
            </p>
            <QuoteAcceptForm token={token} defaultName={quote.client.name} />
          </section>
        )}
      </div>
    </main>
  );
}
