import { notFound } from "next/navigation";
import { formatBillingDate } from "@/lib/billing";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function SignDevisMerciPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const quote = await prisma.quote.findFirst({
    where: { signingToken: token },
    include: { contract: { select: { reference: true } } },
  });
  if (!quote?.signedAt) notFound();

  return (
    <main className="min-h-screen bg-[#f7f4f0] px-4 py-16">
      <div className="mx-auto max-w-lg rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(17,17,17,0.06)] p-8 text-center">
        <p className="text-xs font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
          MEGA
        </p>
        <h1 className="mt-3 text-3xl font-extrabold">Merci</h1>
        <p className="mt-3 text-sm text-stone-600">
          Le devis <strong>{quote.reference}</strong> a reçu votre bon pour
          accord
          {quote.clientSignerName ? ` (${quote.clientSignerName})` : ""} le{" "}
          {formatBillingDate(quote.signedAt)}.
        </p>
        <p className="mt-4 text-sm text-stone-600">
          {quote.contract
            ? `Le contrat ${quote.contract.reference} a été généré. MEGA vous enverra le lien de signature.`
            : "Un contrat va vous être transmis pour signature."}
        </p>
        <a
          href="https://mega-sn.com"
          target="_blank"
          rel="noreferrer"
          className="mt-8 inline-flex rounded-full bg-[var(--panel)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent)]"
        >
          Visiter mega-sn.com
        </a>
      </div>
    </main>
  );
}
