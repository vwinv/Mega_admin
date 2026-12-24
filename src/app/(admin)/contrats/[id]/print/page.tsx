import Link from "next/link";
import { notFound } from "next/navigation";
import { ContractDocument } from "@/components/contracts/contract-document";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function ContratPrintPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission("contrats:consulter");
  const { id } = await params;

  const contract = await prisma.contract.findUnique({
    where: { id },
  });
  if (!contract) notFound();

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-white text-[var(--ink)] print:static print:z-auto">
      <div className="mx-auto max-w-3xl px-8 py-10 print:max-w-none print:px-0 print:py-0">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/contrats/${contract.id}/apercu`}
              className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium hover:bg-[var(--surface-hover)]"
            >
              ← Aperçu
            </Link>
            <Link
              href={`/contrats/${contract.id}`}
              className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium hover:bg-[var(--surface-hover)]"
            >
              Fiche contrat
            </Link>
          </div>
          <button
            type="button"
            className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white"
            id="print-btn"
          >
            Imprimer / PDF
          </button>
          <script
            dangerouslySetInnerHTML={{
              __html: `document.getElementById('print-btn')?.addEventListener('click',()=>window.print());`,
            }}
          />
        </div>

        <ContractDocument contract={contract} />
      </div>
    </div>
  );
}
