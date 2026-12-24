"use client";

import { useActionState } from "react";
import {
  registerPayment,
  type BillingFormState,
} from "@/app/actions/billing";
import { formatXof, PAYMENT_METHOD_LABELS } from "@/lib/billing";

type PaymentFormProps = {
  invoiceId: string;
  remaining: number;
};

const initialState: BillingFormState = undefined;

export function PaymentForm({ invoiceId, remaining }: PaymentFormProps) {
  const action = registerPayment.bind(null, invoiceId);
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <p className="text-sm text-[var(--muted)]">
        Solde restant :{" "}
        <span className="font-semibold text-[var(--ink)]">
          {formatXof(remaining)}
        </span>
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium">Montant *</label>
          <input
            name="amount"
            type="number"
            min="1"
            step="1"
            required
            defaultValue={remaining > 0 ? String(remaining) : ""}
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Mode *</label>
          <select
            name="method"
            defaultValue="TRANSFER"
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          >
            {Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Date</label>
          <input
            type="date"
            name="paidAt"
            defaultValue={new Date().toISOString().slice(0, 10)}
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">
            Réf. paiement
          </label>
          <input
            name="reference"
            placeholder="N° virement, transaction…"
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium">Notes</label>
          <textarea
            name="notes"
            rows={2}
            className="w-full rounded-2xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
      </div>

      {state?.message ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending || remaining <= 0}
        className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
      >
        {pending ? "Enregistrement…" : "Enregistrer le paiement + reçu"}
      </button>
    </form>
  );
}
