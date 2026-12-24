import Link from "next/link";
import { createProject } from "@/app/actions/projects";
import { Header } from "@/components/admin/header";
import { ProjectForm } from "@/components/projects/project-form";
import { MegaCard, cardTone } from "@/components/ui/mega-card";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function NouveauProjetPage() {
  await requirePermission("projets:creer");

  const [clients, contracts, users] = await Promise.all([
    prisma.client.findMany({
      where: { status: "ACTIVE" },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.contract.findMany({
      orderBy: { updatedAt: "desc" },
      take: 80,
      select: { id: true, reference: true, title: true },
    }),
    prisma.user.findMany({
      where: { status: "ACTIVE", type: "HUMAN" },
      orderBy: { lastName: "asc" },
      select: { id: true, firstName: true, lastName: true },
    }),
  ]);

  return (
    <>
      <Header title="Nouveau projet" subtitle="Ouvrir une mission MEGA." />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <Link
          href="/projets"
          className="inline-flex text-sm font-semibold text-[var(--accent)]"
        >
          ← Retour
        </Link>
        <MegaCard as="section" tone={cardTone(0)} className="p-6">
          <ProjectForm
            action={createProject}
            submitLabel="Créer le projet"
            clients={clients}
            contracts={contracts.map((c) => ({
              id: c.id,
              name: `${c.reference} — ${c.title}`,
            }))}
            users={users.map((u) => ({
              id: u.id,
              name: `${u.firstName} ${u.lastName}`,
            }))}
            initial={{ status: "ACTIVE" }}
          />
        </MegaCard>
      </div>
    </>
  );
}
