import {
  formatBillingDate,
  formatXof,
} from "@/lib/billing";

const TABLE_HEADER = "bg-[var(--accent)] text-white";
const TABLE_ACCENT = "bg-[var(--accent)] text-white font-semibold";

export type BillingDocLine = {
  id: string;
  description: string;
  duration?: string | null;
  quantity: number;
  unitPrice: number;
  amount: number;
};

export type BillingDocumentData = {
  kind: "quote" | "invoice";
  reference: string;
  title: string;
  issueDate: Date | string;
  clientName: string;
  applyTax: boolean;
  taxRate: number;
  applyDiscount: boolean;
  discountAmount: number;
  subtotal: number;
  taxAmount: number;
  linesTotal?: number;
  carriedBalance?: number;
  previousInvoiceReference?: string | null;
  total: number;
  paymentTerms?: string | null;
  lines: BillingDocLine[];
  clientSignerName?: string | null;
  clientSignatureData?: string | null;
  signedAt?: Date | string | null;
  signatureMethod?: "NONE" | "PHYSICAL" | "ELECTRONIC";
};

export function BillingDocument({ doc }: { doc: BillingDocumentData }) {
  const label = doc.kind === "quote" ? "DEVIS" : "FACTURE";
  const linesTotal = doc.linesTotal ?? doc.total - (doc.carriedBalance || 0);
  const showCarry = (doc.carriedBalance || 0) > 0;

  return (
    <article className="bg-white text-[#1a1a1a]">
      <header className="mb-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/imagevertical.png"
          alt="MEGA"
          className="h-16 w-auto object-contain"
        />
        <p className="mt-3 text-sm">Établi par : MEGA</p>
        <p className="text-sm">Courriel : contact@mega-sn.com</p>
        <p className="text-sm">Téléphone : 78 450 40 52</p>
        <h1 className="mt-6 text-center text-xl font-extrabold tracking-tight">
          {label} {doc.reference} — {doc.title}
        </h1>
        <p className="mt-2 text-center text-sm">
          Date : {formatBillingDate(doc.issueDate)}
        </p>
        <p className="text-center text-sm">Client : {doc.clientName}</p>
      </header>

      <section>
        <h2 className="mb-2 text-base font-bold">1 - Prestations</h2>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className={TABLE_HEADER}>
              <th className="border border-[var(--accent)] px-3 py-2 text-left font-semibold">
                DÉSIGNATION
              </th>
              <th className="border border-[var(--accent)] px-3 py-2 text-left font-semibold w-24">
                DUREE
              </th>
              <th className="border border-[var(--accent)] px-3 py-2 text-right font-semibold w-36">
                PRIX (FCFA)
              </th>
            </tr>
          </thead>
          <tbody>
            {doc.lines.map((line, index) => (
              <tr
                key={line.id}
                className={
                  index % 2 === 0 ? "bg-white" : "bg-[var(--accent-soft)]"
                }
              >
                <td className="border border-stone-300 px-3 py-2 align-top whitespace-pre-wrap">
                  {line.description}
                </td>
                <td className="border border-stone-300 px-3 py-2 align-top">
                  {line.duration || "—"}
                </td>
                <td className="border border-stone-300 px-3 py-2 align-top text-right">
                  {formatXof(line.amount)}
                </td>
              </tr>
            ))}
            <tr className={TABLE_ACCENT}>
              <td className="border border-[var(--accent)] px-3 py-2" colSpan={2}>
                Sous - Total HT
              </td>
              <td className="border border-[var(--accent)] px-3 py-2 text-right">
                {formatXof(doc.subtotal)}
              </td>
            </tr>
            {doc.applyDiscount && doc.discountAmount > 0 ? (
              <tr>
                <td className="border border-stone-300 px-3 py-2" colSpan={2}>
                  Remise
                </td>
                <td className="border border-stone-300 px-3 py-2 text-right">
                  - {formatXof(doc.discountAmount)}
                </td>
              </tr>
            ) : null}
            <tr className={TABLE_ACCENT}>
              <td className="border border-[var(--accent)] px-3 py-2" colSpan={2}>
                Total HT
              </td>
              <td className="border border-[var(--accent)] px-3 py-2 text-right">
                {formatXof(doc.subtotal - (doc.discountAmount || 0))}
              </td>
            </tr>
            {doc.applyTax ? (
              <tr>
                <td className="border border-stone-300 px-3 py-2" colSpan={2}>
                  TVA {doc.taxRate}%
                </td>
                <td className="border border-stone-300 px-3 py-2 text-right">
                  {formatXof(doc.taxAmount)}
                </td>
              </tr>
            ) : (
              <tr>
                <td className="border border-stone-300 px-3 py-2" colSpan={2}>
                  TVA
                </td>
                <td className="border border-stone-300 px-3 py-2 text-right">
                  Non applicable
                </td>
              </tr>
            )}
            <tr className={TABLE_ACCENT}>
              <td className="border border-[var(--accent)] px-3 py-2" colSpan={2}>
                Sous - Total TTC
              </td>
              <td className="border border-[var(--accent)] px-3 py-2 text-right">
                {formatXof(linesTotal)}
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      {showCarry ? (
        <section className="mt-8">
          <h2 className="mb-2 text-base font-bold">
            2 - Rappel facture initiale
            {doc.previousInvoiceReference
              ? ` (${doc.previousInvoiceReference})`
              : ""}
          </h2>
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className={TABLE_HEADER}>
                <th className="border border-[var(--accent)] px-3 py-2 text-left font-semibold">
                  DÉSIGNATION
                </th>
                <th className="border border-[var(--accent)] px-3 py-2 text-right font-semibold w-36">
                  PRIX (FCFA)
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-stone-300 px-3 py-2">Reliquat</td>
                <td className="border border-stone-300 px-3 py-2 text-right">
                  {formatXof(doc.carriedBalance)}
                </td>
              </tr>
            </tbody>
          </table>
        </section>
      ) : null}

      <section className="mt-8">
        <h2 className="mb-2 text-base font-bold">
          {showCarry ? "3" : "2"} - Total général
        </h2>
        <table className="w-full border-collapse text-sm">
          <thead>
              <tr className={TABLE_HEADER}>
              <th className="border border-[var(--accent)] px-3 py-2 text-left font-semibold">
                DÉSIGNATION
              </th>
              <th className="border border-[var(--accent)] px-3 py-2 text-right font-semibold w-36">
                PRIX (FCFA)
              </th>
            </tr>
          </thead>
          <tbody>
            {showCarry ? (
              <>
                <tr>
                  <td className="border border-stone-300 px-3 py-2">Reliquat</td>
                  <td className="border border-stone-300 px-3 py-2 text-right">
                    {formatXof(doc.carriedBalance)}
                  </td>
                </tr>
                <tr>
                  <td className="border border-stone-300 px-3 py-2">
                    Nouvelles prestations
                  </td>
                  <td className="border border-stone-300 px-3 py-2 text-right">
                    {formatXof(linesTotal)}
                  </td>
                </tr>
              </>
            ) : null}
            <tr className={TABLE_ACCENT}>
              <td className="border border-[var(--accent)] px-3 py-2">Total</td>
              <td className="border border-[var(--accent)] px-3 py-2 text-right">
                {formatXof(doc.total)}
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      {doc.paymentTerms ? (
        <p className="mt-6 text-sm">
          <span className="font-semibold">Conditions de paiement : </span>
          {doc.paymentTerms}
        </p>
      ) : null}

      {doc.kind === "quote" ? (
        <section className="mt-12">
          <p className="mb-4 text-sm font-semibold">Bon pour accord</p>
          {doc.signedAt ? (
            <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              Bon pour accord
              {doc.signatureMethod === "PHYSICAL"
                ? " (physique)"
                : " (en ligne)"}
              {doc.clientSignerName ? ` — ${doc.clientSignerName}` : ""} le{" "}
              {formatBillingDate(doc.signedAt)}.
            </p>
          ) : (
            <p className="text-sm text-stone-500">
              En attente du bon pour accord du client. La signature
              s&apos;effectue sur le contrat.
            </p>
          )}
        </section>
      ) : (
        <section className="mt-12">
          <p className="mb-6 text-sm font-semibold">
            Signatures des différentes parties :
          </p>
          <div className="grid gap-10 sm:grid-cols-2">
            <div>
              <p className="font-semibold">MEGA</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/signature.PNG"
                alt="Signature MEGA"
                className="mt-3 h-20 w-auto object-contain"
              />
            </div>
            <div>
              <p className="font-semibold">Le Client</p>
              {doc.clientSignatureData ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={doc.clientSignatureData}
                  alt="Signature client"
                  className="mt-3 h-20 w-auto object-contain"
                />
              ) : doc.signedAt ? (
                <p className="mt-6 text-sm italic text-stone-500">
                  Signé
                  {doc.signatureMethod === "PHYSICAL"
                    ? " physiquement"
                    : " électroniquement"}
                  {doc.clientSignerName ? ` par ${doc.clientSignerName}` : ""} le{" "}
                  {formatBillingDate(doc.signedAt)}
                </p>
              ) : (
                <div className="mt-8 h-16 border-b border-stone-400" />
              )}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
