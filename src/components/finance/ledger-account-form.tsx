"use client";

import { useActionState } from "react";
import {
  createLedgerAccount,
  type FinanceFormState,
} from "@/app/actions/finance";
import { LEDGER_ACCOUNT_TYPE_LABELS } from "@/lib/finance";

const initialState: FinanceFormState = undefined;

export function LedgerAccountForm() {
  const [state, formAction, pending] = useActionState(
    createLedgerAccount,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium">Code *</label>
          <input
            name="code"
            required
            placeholder="Ex. 618"
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
          {state?.errors?.code ? (
            <p className="mt-1 text-xs text-red-600">{state.errors.code[0]}</p>
          ) : null}
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Type *</label>
          <select
            name="type"
            defaultValue="EXPENSE"
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          >
            {Object.entries(LEDGER_ACCOUNT_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium">Nom *</label>
          <input
            name="name"
            required
            minLength={2}
            placeholder="Ex. Publicité"
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
          {state?.errors?.name ? (
            <p className="mt-1 text-xs text-red-600">{state.errors.name[0]}</p>
          ) : null}
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium">Description</label>
          <input
            name="description"
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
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
        {pending ? "Création…" : "Ajouter le compte"}
      </button>
    </form>
  );
}
