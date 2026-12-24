"use client";

import { useActionState, useMemo, useState } from "react";
import type { BillingFormState } from "@/app/actions/billing";
import {
  computeDocumentTotals,
  computeLineAmount,
  formatXof,
  invoiceRemaining,
} from "@/lib/billing";

type ClientOption = { id: string; name: string };
type PreviousInvoiceOption = {
  id: string;
  reference: string;
  clientId: string;
  total: number;
  amountPaid: number;
};

type Line = {
  key: string;
  description: string;
  duration: string;
  quantity: string;
  unitPrice: string;
};

export type DocumentFormInitial = {
  clientId?: string;
  title?: string;
  issueDate?: string;
  dueOrValid?: string;
  applyTax?: boolean;
  taxRate?: number;
  applyDiscount?: boolean;
  discountType?: "AMOUNT" | "PERCENT";
  discountValue?: number;
  paymentTerms?: string | null;
  notes?: string | null;
  lines?: Array<{
    description: string;
    duration?: string | null;
    quantity: number;
    unitPrice: number;
  }>;
};

type DocumentFormProps = {
  action: (
    prev: BillingFormState,
    formData: FormData,
  ) => Promise<BillingFormState>;
  clients: ClientOption[];
  previousInvoices?: PreviousInvoiceOption[];
  kind: "quote" | "invoice";
  submitLabel: string;
  initial?: DocumentFormInitial;
  lockClient?: boolean;
};

const initialState: BillingFormState = undefined;

function toDateInput(value?: string | Date | null) {
  if (!value) return "";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export function DocumentForm({
  action,
  clients,
  previousInvoices = [],
  kind,
  submitLabel,
  initial,
  lockClient = false,
}: DocumentFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const [clientId, setClientId] = useState(
    initial?.clientId || clients[0]?.id || "",
  );
  const [applyTax, setApplyTax] = useState(Boolean(initial?.applyTax));
  const [taxRate, setTaxRate] = useState(String(initial?.taxRate ?? 18));
  const [applyDiscount, setApplyDiscount] = useState(
    Boolean(initial?.applyDiscount),
  );
  const [discountType, setDiscountType] = useState<"AMOUNT" | "PERCENT">(
    initial?.discountType || "PERCENT",
  );
  const [discountValue, setDiscountValue] = useState(
    String(initial?.discountValue ?? 0),
  );
  const [previousInvoiceId, setPreviousInvoiceId] = useState("");
  const [lines, setLines] = useState<Line[]>(() => {
    if (initial?.lines?.length) {
      return initial.lines.map((line, index) => ({
        key: String(index + 1),
        description: line.description,
        duration: line.duration || "",
        quantity: String(line.quantity),
        unitPrice: String(line.unitPrice),
      }));
    }
    return [
      {
        key: "1",
        description: "",
        duration: "",
        quantity: "1",
        unitPrice: "0",
      },
    ];
  });

  const clientPrevious = previousInvoices.filter(
    (inv) => inv.clientId === clientId,
  );
  const selectedPrevious = clientPrevious.find(
    (inv) => inv.id === previousInvoiceId,
  );
  const carriedBalance = selectedPrevious
    ? invoiceRemaining(selectedPrevious.total, selectedPrevious.amountPaid)
    : 0;

  const totals = useMemo(() => {
    const parsed = lines.map((line) => ({
      quantity: Number(line.quantity) || 0,
      unitPrice: Number(line.unitPrice) || 0,
    }));
    return computeDocumentTotals({
      lines: parsed,
      applyTax,
      taxRate: Number(taxRate) || 0,
      applyDiscount,
      discountType,
      discountValue: Number(discountValue) || 0,
      carriedBalance,
    });
  }, [
    lines,
    applyTax,
    taxRate,
    applyDiscount,
    discountType,
    discountValue,
    carriedBalance,
  ]);

  function updateLine(key: string, patch: Partial<Line>) {
    setLines((prev) =>
      prev.map((line) => (line.key === key ? { ...line, ...patch } : line)),
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      <section className="rounded-2xl bg-white p-4 shadow-[0_8px_24px_rgba(17,17,17,0.06)]">
        <p className="text-xs font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
          {kind === "quote" ? "Devis" : "Facture"}
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium">Client *</label>
            <select
              name="clientId"
              required
              value={clientId}
              disabled={lockClient}
              onChange={(e) => {
                setClientId(e.target.value);
                setPreviousInvoiceId("");
              }}
              className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)] disabled:opacity-70"
            >
              {clients.length === 0 ? (
                <option value="">Aucun client</option>
              ) : null}
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.name}
                </option>
              ))}
            </select>
            {lockClient ? (
              <input type="hidden" name="clientId" value={clientId} />
            ) : null}
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium">Titre *</label>
            <input
              name="title"
              required
              defaultValue={initial?.title || ""}
              className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Date d&apos;émission
            </label>
            <input
              type="date"
              name="issueDate"
              defaultValue={
                toDateInput(initial?.issueDate) ||
                new Date().toISOString().slice(0, 10)
              }
              className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
          {kind === "invoice" ? (
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Échéance
              </label>
              <input
                type="date"
                name="dueOrValid"
                defaultValue={toDateInput(initial?.dueOrValid)}
                className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>
          ) : (
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Valable jusqu&apos;au
              </label>
              <input
                type="date"
                name="dueOrValid"
                defaultValue={toDateInput(initial?.dueOrValid)}
                className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>
          )}

          {kind === "invoice" ? (
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium">
                Reconduire une facture non soldée
              </label>
              <select
                name="previousInvoiceId"
                value={previousInvoiceId}
                onChange={(e) => setPreviousInvoiceId(e.target.value)}
                className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
              >
                <option value="">Aucune</option>
                {clientPrevious.map((inv) => {
                  const reste = invoiceRemaining(inv.total, inv.amountPaid);
                  return (
                    <option key={inv.id} value={inv.id}>
                      {inv.reference} — reste {formatXof(reste)} FCFA
                    </option>
                  );
                })}
              </select>
              {carriedBalance > 0 ? (
                <p className="mt-2 text-xs text-[var(--muted)]">
                  Reliquat reporté : {formatXof(carriedBalance)} FCFA
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-4 shadow-[0_8px_24px_rgba(17,17,17,0.06)]">
        <p className="text-xs font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
          TVA &amp; remise
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              name="applyTax"
              checked={applyTax}
              onChange={(e) => setApplyTax(e.target.checked)}
            />
            Appliquer la TVA
          </label>
          {applyTax ? (
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Taux TVA (%)
              </label>
              <input
                name="taxRate"
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
                className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>
          ) : (
            <input type="hidden" name="taxRate" value="0" />
          )}

          <label className="flex items-center gap-3 text-sm sm:col-span-2">
            <input
              type="checkbox"
              name="applyDiscount"
              checked={applyDiscount}
              onChange={(e) => setApplyDiscount(e.target.checked)}
            />
            Appliquer une remise
          </label>
          {applyDiscount ? (
            <>
              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Type de remise
                </label>
                <select
                  name="discountType"
                  value={discountType}
                  onChange={(e) =>
                    setDiscountType(e.target.value as "AMOUNT" | "PERCENT")
                  }
                  className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                >
                  <option value="PERCENT">Pourcentage (%)</option>
                  <option value="AMOUNT">Montant (FCFA)</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Valeur
                </label>
                <input
                  name="discountValue"
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                />
              </div>
            </>
          ) : (
            <>
              <input type="hidden" name="discountType" value="PERCENT" />
              <input type="hidden" name="discountValue" value="0" />
            </>
          )}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-4 shadow-[0_8px_24px_rgba(17,17,17,0.06)]">
        <p className="text-xs font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
          Lignes
        </p>

        <div className="mt-4 space-y-4">
          {lines.map((line, index) => (
            <div
              key={line.key}
              className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold tracking-[0.14em] text-[var(--muted)] uppercase">
                  Ligne {index + 1}
                </p>
                <button
                  type="button"
                  disabled={lines.length === 1}
                  onClick={() =>
                    setLines((prev) => prev.filter((l) => l.key !== line.key))
                  }
                  className="rounded-full px-3 py-1.5 text-xs font-semibold text-red-700 disabled:opacity-40"
                >
                  Retirer
                </button>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Désignation *
                </label>
                <textarea
                  name="lineDescription"
                  required
                  rows={6}
                  placeholder="Description détaillée de la prestation…"
                  value={line.description}
                  onChange={(e) =>
                    updateLine(line.key, { description: e.target.value })
                  }
                  className="min-h-[140px] w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm leading-relaxed outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Durée
                  </label>
                  <input
                    name="lineDuration"
                    placeholder="Ex. 5 j"
                    value={line.duration}
                    onChange={(e) =>
                      updateLine(line.key, { duration: e.target.value })
                    }
                    className="w-full rounded-full border border-[var(--border)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Quantité
                  </label>
                  <input
                    name="lineQuantity"
                    type="number"
                    min="0"
                    step="0.01"
                    value={line.quantity}
                    onChange={(e) =>
                      updateLine(line.key, { quantity: e.target.value })
                    }
                    className="w-full rounded-full border border-[var(--border)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Prix unitaire
                  </label>
                  <input
                    name="lineUnitPrice"
                    type="number"
                    min="0"
                    step="1"
                    value={line.unitPrice}
                    onChange={(e) =>
                      updateLine(line.key, { unitPrice: e.target.value })
                    }
                    className="w-full rounded-full border border-[var(--border)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Montant
                  </label>
                  <p className="flex h-[42px] items-center rounded-full border border-[var(--border)] bg-white px-4 text-sm font-semibold">
                    {formatXof(
                      computeLineAmount(
                        Number(line.quantity) || 0,
                        Number(line.unitPrice) || 0,
                      ),
                    )}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() =>
            setLines((prev) => [
              ...prev,
              {
                key: String(Date.now()),
                description: "",
                duration: "",
                quantity: "1",
                unitPrice: "0",
              },
            ])
          }
          className="mt-4 w-full rounded-full border border-[var(--border)] px-4 py-2.5 text-sm font-semibold hover:bg-[var(--surface-hover)]"
        >
          + Ligne
        </button>

        <dl className="mt-5 space-y-1 border-t border-[var(--border)] pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-[var(--muted)]">Sous-total HT</dt>
            <dd className="font-semibold">{formatXof(totals.subtotal)}</dd>
          </div>
          {totals.discountAmount > 0 ? (
            <div className="flex justify-between">
              <dt className="text-[var(--muted)]">Remise</dt>
              <dd className="font-semibold">
                - {formatXof(totals.discountAmount)}
              </dd>
            </div>
          ) : null}
          <div className="flex justify-between">
            <dt className="text-[var(--muted)]">TVA</dt>
            <dd className="font-semibold">{formatXof(totals.taxAmount)}</dd>
          </div>
          {carriedBalance > 0 ? (
            <div className="flex justify-between">
              <dt className="text-[var(--muted)]">Reliquat</dt>
              <dd className="font-semibold">{formatXof(carriedBalance)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between text-base">
            <dt className="font-semibold">Total général</dt>
            <dd className="font-extrabold">{formatXof(totals.total)}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-2xl bg-white p-4 shadow-[0_8px_24px_rgba(17,17,17,0.06)]">
        <label className="mb-1.5 block text-sm font-medium">
          Conditions de paiement
        </label>
        <input
          name="paymentTerms"
          placeholder="Ex. 40 % à la commande, le reste à la livraison"
          defaultValue={initial?.paymentTerms || ""}
          className="mb-4 w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
        />
        <label className="mb-1.5 block text-sm font-medium">Notes</label>
        <textarea
          name="notes"
          rows={2}
          defaultValue={initial?.notes || ""}
          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
        />
      </section>

      {state?.message ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending || clients.length === 0}
        className="rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] disabled:opacity-60"
      >
        {pending ? "Enregistrement…" : submitLabel}
      </button>
    </form>
  );
}
