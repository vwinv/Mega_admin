import { createClient } from "@/app/actions/clients";
import { Header } from "@/components/admin/header";
import { ClientForm } from "@/components/clients/client-form";
import { requirePermission } from "@/lib/auth";

export const instant = false;

export default async function NewClientPage() {
  await requirePermission("clients:creer");

  return (
    <>
      <Header
        title="Nouveau client"
        subtitle="Entreprise ou personne physique."
      />
      <div className="px-6 pb-12 sm:px-8 lg:px-10">
        <div className="max-w-3xl">
          <ClientForm
            action={createClient}
            submitLabel="Créer le client"
            includePrimaryContact
          />
        </div>
      </div>
    </>
  );
}
