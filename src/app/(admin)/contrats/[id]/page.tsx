import Link from "next/link";
import { notFound } from "next/navigation";
import {
  deleteContract,
  markContractPhysicallySigned,
  resetContractSignature,
} from "@/app/actions/contracts";
import { createProjectFromContract } from "@/app/actions/projects";
import { Header } from "@/components/admin/header";
import { SigningLinkPanel } from "@/components/contracts/signing-link-panel";
import { MegaCard, cardTone } from "@/components/ui/mega-card";
import { requirePermission } from "@/lib/auth";
import {
  CONTRACT_SIGNATURE_METHOD_LABELS,
  CONTRACT_STATUS_LABELS,
  CONTRACT_TEMPLATES,
  CONTRACT_TYPE_LABELS,
  contractSigningUrl,
  formatAmountXof,
  formatContractDate,
} from "@/lib/contracts";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function ContratDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lien?: string; valide?: string }>;
}) {
  const user = await requirePermission("contrats:consulter");
  const { id } = await params;
  const query = await searchParams;

  const contract = await prisma.contract.findUnique({
    where: { id },
    include: {
      client: true,
      referrer: true,
      quote: { select: { id: true, reference: true } },
      invoices: {
        select: { id: true, reference: true },
        orderBy: { createdAt: "asc" },
        take: 3,
      },
      projects: { select: { id: true, reference: true }, take: 1 },
    },
  });
  if (!contract) notFound();

  const canEdit = user.permissions.includes("contrats:modifier");
  const canDelete = user.permissions.includes("contrats:supprimer");
  const canCreateProject = user.permissions.includes("projets:creer");
  const linkedProject = contract.projects[0];
  const isSigned = contract.status === "SIGNED";
  const isDraft = contract.status === "DRAFT";
  const template =
    contract.templateKey === "contrat_service"
      ? CONTRACT_TEMPLATES.SERVICE
      : null;

  return (
    <>
      <Header
        title={contract.reference}
        subtitle={`${CONTRACT_TYPE_LABELS[contract.type]} · ${CONTRACT_STATUS_LABELS[contract.status]}`}
      />

      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        {query.valide === "1" ? (
          <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            Contrat validé. Vous pouvez maintenant créer un lien de signature
            électronique.
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/contrats"
            className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-hover)]"
          >
            ← Retour
          </Link>
          {linkedProject ? (
            <Link
              href={`/projets/${linkedProject.id}`}
              className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              Projet {linkedProject.reference}
            </Link>
          ) : canCreateProject && isSigned ? (
            <form action={createProjectFromContract.bind(null, contract.id)}>
              <button
                type="submit"
                className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                Ouvrir le projet
              </button>
            </form>
          ) : null}
          {contract.quote ? (
            <Link
              href={`/facturation/devis/${contract.quote.id}`}
              className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-hover)]"
            >
              Devis {contract.quote.reference}
            </Link>
          ) : null}
          {contract.invoices.map((invoice) => (
            <Link
              key={invoice.id}
              href={`/facturation/factures/${invoice.id}`}
              className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-hover)]"
            >
              Facture {invoice.reference}
            </Link>
          ))}
          {canEdit && !isSigned ? (
            <Link
              href={`/contrats/${contract.id}/edit`}
              className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              Générer le contrat
            </Link>
          ) : null}
          <Link
            href={`/contrats/${contract.id}/apercu`}
            className="rounded-full bg-[var(--panel)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent)]"
          >
            Aperçu
          </Link>
          <Link
            href={`/contrats/${contract.id}/print`}
            target="_blank"
            className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-hover)]"
          >
            Imprimer / PDF
          </Link>
          {canDelete ? (
            <form
              action={async () => {
                "use server";
                await deleteContract(contract.id);
              }}
            >
              <button
                type="submit"
                className="rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                Supprimer
              </button>
            </form>
          ) : null}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
          <div className="space-y-6">
            <MegaCard as="section" tone={cardTone(0)} className="p-6">
              <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
                Synthèse
              </p>
              <h2 className="mt-2 text-2xl font-extrabold">
                {contract.title}
              </h2>
              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                <Item label="Client" value={contract.client?.name} />
                <Item
                  label="Apporteur"
                  value={contract.referrer?.name}
                  href={
                    contract.referrer
                      ? `/apporteurs/${contract.referrer.id}`
                      : undefined
                  }
                />
                <Item
                  label="Montant"
                  value={formatAmountXof(contract.amount)}
                />
                <Item
                  label="Échéance"
                  value={formatContractDate(contract.endDate)}
                />
                <Item
                  label="Début"
                  value={formatContractDate(contract.startDate)}
                />
                <Item
                  label="Validation"
                  value={
                    contract.validationDays
                      ? `${contract.validationDays} jours`
                      : undefined
                  }
                />
              </dl>
            </MegaCard>

            <MegaCard as="section" tone={cardTone(1)} className="p-6">
              <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
                Partie client
              </p>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <Item label="Dénomination" value={contract.partyName} />
                <Item label="Forme juridique" value={contract.partyLegalForm} />
                <Item label="Adresse" value={contract.partyAddress} />
                <Item label="RCCM" value={contract.partyRccm} />
                <Item label="NINEA" value={contract.partyNinea} />
                <Item
                  label="Représenté(e) par"
                  value={contract.partyRepresentative}
                />
                <Item label="Téléphone" value={contract.partyPhone} />
                <Item label="E-mail" value={contract.partyEmail} />
              </dl>
            </MegaCard>

            <MegaCard as="section" tone={cardTone(2)} className="p-6">
              <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
                Objet
              </p>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">
                {contract.objectDescription || "—"}
              </p>
              {contract.referenceDocs ? (
                <>
                  <p className="mega-card-muted mt-5 text-xs font-semibold tracking-[0.18em] uppercase">
                    Documents de référence
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-sm">
                    {contract.referenceDocs}
                  </p>
                </>
              ) : null}
              {contract.notes ? (
                <>
                  <p className="mega-card-muted mt-5 text-xs font-semibold tracking-[0.18em] uppercase">
                    Notes
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-sm">
                    {contract.notes}
                  </p>
                </>
              ) : null}
            </MegaCard>
          </div>

          <aside className="space-y-6">
            <MegaCard as="section" tone={cardTone(0)} className="p-6">
              <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
                Signature
              </p>
              <p className="mt-2 text-sm">
                {
                  CONTRACT_SIGNATURE_METHOD_LABELS[
                    contract.signatureMethod
                  ]
                }
              </p>
              {contract.signedAt ? (
                <p className="mega-card-muted mt-1 text-sm">
                  Le {formatContractDate(contract.signedAt)}
                </p>
              ) : isDraft ? (
                <p className="mega-card-muted mt-2 text-sm">
                  Générez puis validez le contrat avant d&apos;envoyer un lien
                  de signature. La signature MEGA est déjà sur le document.
                </p>
              ) : (
                <p className="mega-card-muted mt-2 text-sm">
                  Contrat prêt : envoyez un lien au client, ou notifiez une
                  signature physique.
                </p>
              )}

              {!isSigned && canEdit ? (
                <div className="mt-5 space-y-3">
                  {isDraft ? (
                    <Link
                      href={`/contrats/${contract.id}/edit`}
                      className="flex w-full items-center justify-center rounded-full border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-hover)]"
                    >
                      Compléter / générer le contrat
                    </Link>
                  ) : (
                    <>
                      <SigningLinkPanel
                        contractId={contract.id}
                        signingUrl={
                          contract.signingToken
                            ? contractSigningUrl(contract.signingToken)
                            : null
                        }
                        partyEmail={contract.partyEmail}
                        partyPhone={contract.partyPhone}
                        reference={contract.reference}
                        showCreatedBanner={
                          query.lien === "1" || query.lien === "ready"
                        }
                      />
                      <form
                        action={async () => {
                          "use server";
                          await markContractPhysicallySigned(contract.id);
                        }}
                      >
                        <button
                          type="submit"
                          className="w-full rounded-full border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-hover)]"
                        >
                          Notifier signature physique
                        </button>
                      </form>
                    </>
                  )}
                </div>
              ) : null}

              {isSigned && canEdit ? (
                <form
                  action={resetContractSignature.bind(null, contract.id)}
                  className="mt-5"
                >
                  <button
                    type="submit"
                    className="w-full rounded-full border border-amber-200 px-4 py-2.5 text-sm font-semibold text-amber-800 hover:bg-amber-50"
                  >
                    Annuler la signature (retester)
                  </button>
                </form>
              ) : null}
            </MegaCard>

            {template ? (
              <MegaCard as="section" tone={cardTone(1)} className="p-6">
                <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
                  Modèle
                </p>
                <p className="mt-2 text-sm font-semibold">
                  {template.label}
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={template.previewPath}
                  alt="Aperçu du contrat de prestation"
                  className="mt-4 w-full rounded-2xl"
                />
              </MegaCard>
            ) : null}
          </aside>
        </div>
      </div>
    </>
  );
}

function Item({
  label,
  value,
  href,
}: {
  label: string;
  value?: string | null;
  href?: string;
}) {
  return (
    <div>
      <dt className="mega-card-muted text-xs font-semibold tracking-[0.14em] uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm">
        {href && value ? (
          <Link href={href} className="font-semibold">
            {value}
          </Link>
        ) : (
          value || "—"
        )}
      </dd>
    </div>
  );
}
