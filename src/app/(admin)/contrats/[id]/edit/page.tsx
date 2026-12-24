import { notFound, redirect } from "next/navigation";
import { updateServiceContract } from "@/app/actions/contracts";
import { Header } from "@/components/admin/header";
import { ServiceContractForm } from "@/components/contracts/service-contract-form";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function EditContratPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission("contrats:modifier");
  const { id } = await params;

  const [contract, clients, referrers] = await Promise.all([
    prisma.contract.findUnique({ where: { id } }),
    prisma.client.findMany({
      where: { status: "ACTIVE" },
      orderBy: { name: "asc" },
      include: { contacts: { where: { isPrimary: true }, take: 1 } },
    }),
    prisma.referrer.findMany({
      where: { status: "ACTIVE" },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!contract) notFound();
  if (contract.status === "SIGNED") {
    redirect(`/contrats/${contract.id}`);
  }
  if (contract.type !== "SERVICE") {
    redirect(`/contrats/${contract.id}`);
  }

  const action = updateServiceContract.bind(null, contract.id);

  return (
    <>
      <Header
        title="Modifier le brouillon"
        subtitle={`${contract.reference} · ajustable tant que non signé`}
      />
      <div className="px-6 pb-12 sm:px-8 lg:px-10">
        <ServiceContractForm
          action={action}
          clients={clients}
          referrers={referrers}
          submitLabel="Enregistrer"
          initial={{
            ...contract,
            clientId: contract.clientId ?? undefined,
          }}
        />
      </div>
    </>
  );
}
