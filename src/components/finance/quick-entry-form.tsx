"use client";

import { useActionState, useMemo, useState } from "react";
import {
  createQuickLedgerEntry,
  type FinanceFormState,
} from "@/app/actions/finance";

type AccountOption = {
  id: string;
  code: string;
  name: string;
  type: string;
};

type CashOption = {
  id: string;
  name: string;
  kind: string;
};

type QuickEntryFormProps = {
  incomeAccounts: AccountOption[];
  expenseAccounts: AccountOption[];
  cashAccounts: CashOption[];
};

const initialState: FinanceFormState = undefined;

export function QuickEntryForm({
  incomeAccounts,
  expenseAccounts,
  cashAccounts,
}: QuickEntryFormProps) {
  const [state, formAction, pending] = useActionState(
    createQuickLedgerEntry,
    initialState,
  );
  const [direction, setDirection] = useState<"IN" | "OUT">("OUT");

  const accounts = useMemo(
    () => (direction === "IN" ? incomeAccounts : expenseAccounts),
    [direction, expenseAccounts, incomeAccounts],
  );

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="direction" value={direction} />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setDirection("IN")}
          className={
            direction === "IN"
              ? "rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white"
              : "rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium hover:bg-[var(--surface-hover)]"
          }
        >
          Entrée (produit)
        </button>
        <button
          type="button"
          onClick={() => setDirection("OUT")}
          className={
            direction === "OUT"
              ? "rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
              : "rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium hover:bg-[var(--surface-hover)]"
          }
        >
          Sortie (charge)
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium">Libellé *</label>
          <input
            name="label"
            required
            minLength={3}
            placeholder={
              direction === "IN"
                ? "Ex. Apport capital, autre produit…"
                : "Ex. Achat licences, loyer bureau…"
            }
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
          {state?.errors?.label ? (
            <p className="mt-1 text-xs text-red-600">{state.errors.label[0]}</p>
          ) : null}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium">Montant *</label>
          <input
            name="amount"
            type="number"
            min="1"
            step="1"
            required
            placeholder="FCFA"
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
          {state?.errors?.amount ? (
            <p className="mt-1 text-xs text-red-600">{state.errors.amount[0]}</p>
          ) : null}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium">Date</label>
          <input
            type="date"
            name="date"
            defaultValue={new Date().toISOString().slice(0, 10)}
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium">
            {direction === "IN" ? "Compte de produit *" : "Compte de charge *"}
          </label>
          <select
            name="accountId"
            required
            key={direction}
            defaultValue=""
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          >
            <option value="" disabled>
              Sélectionner…
            </option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.code} — {a.name}
              </option>
            ))}
          </select>
          {state?.errors?.accountId ? (
            <p className="mt-1 text-xs text-red-600">
              {state.errors.accountId[0]}
            </p>
          ) : null}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium">
            Caisse / banque
          </label>
          <select
            name="cashAccountId"
            defaultValue={cashAccounts[0]?.id || ""}
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          >
            {cashAccounts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium">Notes</label>
          <textarea
            name="notes"
            rows={2}
            placeholder="Justificatif, fournisseur, référence…"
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
        disabled={pending}
        className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
      >
        {pending ? "Comptabilisation…" : "Comptabiliser l’écriture"}
      </button>
    </form>
  );
}
