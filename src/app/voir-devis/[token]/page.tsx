import { notFound } from "next/navigation";
import { BillingDocument } from "@/components/billing/billing-document";
import { PrintButton } from "@/components/billing/print-button";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function VoirDevisPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const quote = await prisma.quote.findFirst({
    where: { shareToken: token },
    include: {
      client: true,
      lines: { orderBy: { position: "asc" } },
    },
  });
  if (!quote) notFound();

  return (
    <main className="min-h-screen bg-[#f7f4f0] px-4 py-10">
      <div className="mx-auto mb-4 flex max-w-3xl justify-end print:hidden">
        <PrintButton
          fileName={`devis - ${quote.title} - ${quote.client.name}`}
        />
      </div>
      <div className="print-document mx-auto max-w-3xl rounded-[1.75rem] bg-white p-6 shadow-[0_8px_30px_rgba(17,17,17,0.06)] sm:p-10">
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
            clientSignatureData: quote.clientSignatureData,
            signedAt: quote.signedAt,
            signatureMethod: quote.signatureMethod,
          }}
        />
      </div>
    </main>
  );
}
