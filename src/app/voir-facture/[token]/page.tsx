import { notFound } from "next/navigation";
import { BillingDocument } from "@/components/billing/billing-document";
import { PrintButton } from "@/components/billing/print-button";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function VoirFacturePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const invoice = await prisma.invoice.findFirst({
    where: { shareToken: token },
    include: {
      client: true,
      previousInvoice: { select: { reference: true } },
      lines: { orderBy: { position: "asc" } },
    },
  });
  if (!invoice) notFound();

  return (
    <main className="min-h-screen bg-[#f7f4f0] px-4 py-10">
      <div className="mx-auto mb-4 flex max-w-3xl justify-end print:hidden">
        <PrintButton
          fileName={`facture - ${invoice.title} - ${invoice.client.name}`}
        />
      </div>
      <div className="print-document mx-auto max-w-3xl rounded-[1.75rem] bg-white p-6 shadow-[0_8px_30px_rgba(17,17,17,0.06)] sm:p-10">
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
    </main>
  );
}
