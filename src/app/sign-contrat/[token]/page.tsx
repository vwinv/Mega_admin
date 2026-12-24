import { notFound } from "next/navigation";
import { ContractDocument } from "@/components/contracts/contract-document";
import { ContractSignForm } from "@/components/contracts/contract-sign-form";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function SignContratPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const contract = await prisma.contract.findFirst({
    where: { signingToken: token },
  });

  if (!contract) notFound();

  const expired =
    contract.signingTokenExpiresAt != null &&
    contract.signingTokenExpiresAt.getTime() < Date.now() &&
    contract.status !== "SIGNED";

  if (contract.status === "SIGNED") {
    return (
      <Shell wide>
        <h1 className="text-2xl font-extrabold tracking-tight">
          Contrat déjà signé
        </h1>
        <p className="mt-3 text-sm text-[var(--muted)]">
          Le contrat {contract.reference} a déjà été signé
          {contract.clientSignerName
            ? ` par ${contract.clientSignerName}`
            : ""}
          .
        </p>
        <div className="mt-8 rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(17,17,17,0.06)] p-6 sm:p-10">
          <ContractDocument contract={contract} />
        </div>
      </Shell>
    );
  }

  if (expired) {
    return (
      <Shell>
        <h1 className="text-2xl font-extrabold tracking-tight">
          Lien expiré
        </h1>
        <p className="mt-3 text-sm text-[var(--muted)]">
          Demandez un nouveau lien de signature à MEGA.
        </p>
      </Shell>
    );
  }

  return (
    <Shell wide>
      <p className="text-xs font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
        Signature électronique
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--ink)]">
        Lisez puis signez le contrat
      </h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        Référence {contract.reference}
      </p>

      <section className="mt-8 rounded-[1.75rem] bg-white p-6 shadow-[0_8px_30px_rgba(17,17,17,0.06)] sm:p-10">
        <ContractDocument contract={contract} />
      </section>

      <section className="mt-6 rounded-[1.75rem] bg-white p-6 shadow-[0_8px_30px_rgba(17,17,17,0.06)]">
        <p className="mb-4 text-xs font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
          Votre signature
        </p>
        <ContractSignForm
          token={token}
          defaultName={contract.partyRepresentative || contract.partyName || ""}
        />
      </section>
    </Shell>
  );
}

function Shell({
  children,
  wide = false,
}: {
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <main className="min-h-screen bg-[var(--background)] px-4 py-10 sm:px-6">
      <div className={`mx-auto ${wide ? "max-w-3xl" : "max-w-2xl"}`}>
        <p className="text-sm font-semibold tracking-wide text-[var(--ink)]">
          MEGA SARL
        </p>
        <div className="mt-6">{children}</div>
      </div>
    </main>
  );
}
