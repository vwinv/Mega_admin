import Link from "next/link";
import { notFound } from "next/navigation";
import { validateContract } from "@/app/actions/contracts";
import { ContractDocument } from "@/components/contracts/contract-document";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function ContratApercuPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePermission("contrats:consulter");
  const { id } = await params;

  const contract = await prisma.contract.findUnique({ where: { id } });
  if (!contract) notFound();

  const canEdit = user.permissions.includes("contrats:modifier");
  const isSigned = contract.status === "SIGNED";
  const isValidated = contract.status === "ACTIVE" || isSigned;

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-[var(--background)] text-[var(--ink)]">
      <div className="sticky top-0 z-10 border-b border-[var(--border)] bg-white/95 px-4 py-4 backdrop-blur print:hidden sm:px-6">
        <div className="mx-auto flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
              Contrat généré
            </p>
            <p className="text-sm text-[var(--muted)]">
              Vérifiez le document rempli avec les informations du formulaire.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/contrats/${contract.id}`}
              className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium hover:bg-[var(--surface-hover)]"
            >
              Fermer
            </Link>
            {canEdit && !isSigned ? (
              <Link
                href={`/contrats/${contract.id}/edit`}
                className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold hover:bg-[var(--surface-hover)]"
              >
                Modifier
              </Link>
            ) : null}
            <Link
              href={`/contrats/${contract.id}/print`}
              className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold hover:bg-[var(--surface-hover)]"
            >
              Imprimer / PDF
            </Link>
            {canEdit && !isValidated ? (
              <form action={validateContract.bind(null, contract.id)}>
                <button
                  type="submit"
                  className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
                >
                  Valider le contrat
                </button>
              </form>
            ) : null}
            {isValidated && !isSigned ? (
              <Link
                href={`/contrats/${contract.id}?lien=ready`}
                className="rounded-full bg-[var(--panel)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent)]"
              >
                Passer à la signature
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {!isValidated ? (
          <p className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Brouillon — validez le contrat s&apos;il est conforme, sinon
            modifiez les informations.
          </p>
        ) : (
          <p className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            Contrat validé. Vous pouvez envoyer le lien de signature
            électronique ou notifier une signature physique.
          </p>
        )}
        <div className="rounded-[1.75rem] bg-white p-6 shadow-[0_8px_30px_rgba(17,17,17,0.06)] sm:p-10">
          <ContractDocument contract={contract} />
        </div>
      </div>
    </div>
  );
}
