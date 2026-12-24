import { notFound } from "next/navigation";
import { formatContractDate } from "@/lib/contracts";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function SignContratMerciPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const contract = await prisma.contract.findFirst({
    where: { signingToken: token },
    include: {
      invoices: { select: { reference: true }, take: 1 },
    },
  });
  if (!contract || contract.status !== "SIGNED") notFound();

  return (
    <main className="min-h-screen bg-[var(--background)] px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-lg rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(17,17,17,0.06)] p-8 text-center">
        <p className="text-xs font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
          MEGA
        </p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--ink)]">
          Merci
        </h1>
        <p className="mt-3 text-sm text-[var(--muted)]">
          Le contrat <strong>{contract.reference}</strong> a été signé
          électroniquement
          {contract.clientSignerName
            ? ` par ${contract.clientSignerName}`
            : ""}
          {contract.signedAt
            ? ` le ${formatContractDate(contract.signedAt)}`
            : ""}
          .
        </p>
        {contract.invoices[0] ? (
          <p className="mt-4 text-sm text-[var(--muted)]">
            La facture d&apos;acompte{" "}
            <strong>{contract.invoices[0].reference}</strong> (40 %) a été
            générée.
          </p>
        ) : null}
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
