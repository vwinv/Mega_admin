import Link from "next/link";
import { createJobOffer } from "@/app/actions/careers";
import { Header } from "@/components/admin/header";
import { JobOfferForm } from "@/components/hr/job-offer-form";
import { RhNav } from "@/components/hr/rh-nav";
import { MegaCard, cardTone } from "@/components/ui/mega-card";
import { requirePermission } from "@/lib/auth";

export const instant = false;

export default async function NouvelleOffrePage() {
  await requirePermission("rh:modifier");

  return (
    <>
      <Header
        title="Nouvelle offre"
        subtitle="Elle sera visible sur mega-sn.com dès publication."
      />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <RhNav current="/rh/carrieres" />
        <Link
          href="/rh/carrieres"
          className="inline-flex text-sm font-semibold text-[var(--accent)]"
        >
          ← Retour
        </Link>
        <MegaCard as="section" tone={cardTone(0)} className="p-6">
          <JobOfferForm action={createJobOffer} submitLabel="Créer l’offre" />
        </MegaCard>
      </div>
    </>
  );
}
