import { notFound } from "next/navigation";
import { updateClient } from "@/app/actions/clients";
import { Header } from "@/components/admin/header";
import { ClientForm } from "@/components/clients/client-form";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function EditClientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission("clients:modifier");
  const { id } = await params;

  const client = await prisma.client.findUnique({ where: { id } });
  if (!client) notFound();

  const action = updateClient.bind(null, client.id);

  return (
    <>
      <Header
        title={`Modifier · ${client.name}`}
        subtitle="Mise à jour de la fiche client."
      />
      <div className="px-6 pb-12 sm:px-8 lg:px-10">
        <div className="max-w-3xl">
          <ClientForm
            action={action}
            submitLabel="Enregistrer"
            initial={client}
          />
        </div>
      </div>
    </>
  );
}
