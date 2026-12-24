import { notFound } from "next/navigation";
import { updateReferrer } from "@/app/actions/referrers";
import { Header } from "@/components/admin/header";
import { ReferrerForm } from "@/components/referrers/referrer-form";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function EditApporteurPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission("apporteurs:modifier");
  const { id } = await params;
  const referrer = await prisma.referrer.findUnique({ where: { id } });
  if (!referrer) notFound();

  const action = updateReferrer.bind(null, referrer.id);

  return (
    <>
      <Header
        title="Modifier l'apporteur"
        subtitle={referrer.name}
      />
      <div className="px-6 pb-12 sm:px-8 lg:px-10">
        <ReferrerForm
          action={action}
          submitLabel="Enregistrer"
          initial={referrer}
        />
      </div>
    </>
  );
}
