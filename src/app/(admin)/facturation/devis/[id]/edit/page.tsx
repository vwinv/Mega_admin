import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { updateQuote } from "@/app/actions/billing";
import { Header } from "@/components/admin/header";
import { DocumentForm } from "@/components/billing/document-form";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function EditDevisPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission("devis:modifier");
  const { id } = await params;

  const [quote, clients] = await Promise.all([
    prisma.quote.findUnique({
      where: { id },
      include: {
        client: { select: { id: true, name: true } },
        lines: { orderBy: { position: "asc" } },
        contract: { select: { id: true } },
      },
    }),
    prisma.client.findMany({
      where: { status: "ACTIVE" },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!quote) notFound();

  if (
    quote.signedAt ||
    quote.contract ||
    quote.status === "ACCEPTED" ||
    quote.status === "CONVERTED"
  ) {
    redirect(`/facturation/devis/${quote.id}`);
  }

  const action = updateQuote.bind(null, quote.id);
  const clientOptions = clients.some((c) => c.id === quote.clientId)
    ? clients
    : [...clients, { id: quote.client.id, name: quote.client.name }];

  return (
    <>
      <Header
        title={`Modifier ${quote.reference}`}
        subtitle={quote.title}
      />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <Link
          href={`/facturation/devis/${quote.id}`}
          className="inline-flex rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium hover:bg-[var(--surface-hover)]"
        >
          ← Retour au devis
        </Link>

        <DocumentForm
          action={action}
          clients={clientOptions}
          kind="quote"
          submitLabel="Enregistrer les modifications"
          initial={{
            clientId: quote.clientId,
            title: quote.title,
            issueDate: quote.issueDate.toISOString(),
            dueOrValid: quote.validUntil?.toISOString(),
            applyTax: quote.applyTax,
            taxRate: quote.taxRate,
            applyDiscount: quote.applyDiscount,
            discountType: quote.discountType,
            discountValue: quote.discountValue,
            paymentTerms: quote.paymentTerms,
            notes: quote.notes,
            lines: quote.lines.map((line) => ({
              description: line.description,
              duration: line.duration,
              quantity: line.quantity,
              unitPrice: line.unitPrice,
            })),
          }}
        />
      </div>
    </>
  );
}
