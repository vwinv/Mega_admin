import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/admin/header";
import { requirePermission } from "@/lib/auth";
import {
  formatBillingDate,
  formatXof,
  PAYMENT_METHOD_LABELS,
} from "@/lib/billing";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function RecuDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission("paiements:consulter");
  const { id } = await params;

  const receipt = await prisma.receipt.findUnique({
    where: { id },
    include: {
      payment: {
        include: {
          invoice: {
            include: { client: true },
          },
        },
      },
    },
  });
  if (!receipt) notFound();

  const { payment } = receipt;
  const { invoice } = payment;

  return (
    <>
      <Header
        title={receipt.reference}
        subtitle={`Reçu de paiement · ${invoice.client.name}`}
      />
      <div className="space-y-6 px-6 pb-12 sm:px-8 lg:px-10">
        <div className="flex flex-wrap gap-3 print:hidden">
          <Link
            href="/facturation/recus"
            className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium hover:bg-[var(--surface-hover)]"
          >
            ← Retour
          </Link>
          <Link
            href={`/facturation/factures/${invoice.id}`}
            className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold hover:bg-[var(--surface-hover)]"
          >
            Facture {invoice.reference}
          </Link>
          <button
            type="button"
            id="print-btn"
            className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
          >
            Imprimer
          </button>
          <script
            dangerouslySetInnerHTML={{
              __html: `document.getElementById('print-btn')?.addEventListener('click',()=>window.print());`,
            }}
          />
        </div>

        <article className="mx-auto max-w-2xl rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(17,17,17,0.06)] p-8 sm:p-10">
          <div className="flex items-start justify-between gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/logo.png"
              alt="MEGA"
              className="h-12 w-auto object-contain"
            />
            <div className="text-right text-sm">
              <p className="font-semibold">MEGA SARL</p>
              <p className="text-[var(--muted)]">Ouakam, Dakar</p>
            </div>
          </div>

          <h1 className="mt-8 text-center text-2xl font-extrabold tracking-tight">
            REÇU DE PAIEMENT
          </h1>
          <p className="mt-2 text-center text-sm text-[var(--muted)]">
            {receipt.reference}
          </p>

          <dl className="mt-8 space-y-3 text-sm">
            <Row label="Reçu de" value={invoice.client.name} />
            <Row
              label="Montant"
              value={formatXof(payment.amount)}
              strong
            />
            <Row
              label="Mode de paiement"
              value={PAYMENT_METHOD_LABELS[payment.method]}
            />
            <Row label="Date" value={formatBillingDate(receipt.issuedAt)} />
            <Row label="Facture" value={invoice.reference} />
            {payment.reference ? (
              <Row label="Réf. transaction" value={payment.reference} />
            ) : null}
            {payment.notes ? <Row label="Notes" value={payment.notes} /> : null}
          </dl>

          <p className="mt-10 text-sm text-[var(--muted)]">
            Nous accusons réception de la somme indiquée au titre de la facture{" "}
            {invoice.reference}.
          </p>

          <div className="mt-10">
            <p className="text-sm font-semibold">Pour MEGA</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/signature.PNG"
              alt="Signature MEGA"
              className="mt-3 h-20 w-auto object-contain"
            />
            <p className="mt-1 text-xs text-[var(--muted)]">
              Ndeye Aminata Sow — Dirigeante
            </p>
          </div>
        </article>
      </div>
    </>
  );
}

function Row({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex justify-between gap-4 border-b border-[var(--border)] py-2">
      <dt className="text-[var(--muted)]">{label}</dt>
      <dd className={strong ? "font-extrabold" : "font-medium"}>{value}</dd>
    </div>
  );
}
