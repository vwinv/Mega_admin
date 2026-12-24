"use client";

import { useActionState } from "react";
import type { ReferrerFormState } from "@/app/actions/referrers";
import { REFERRER_STATUS_LABELS } from "@/lib/referrers";

type ReferrerFormProps = {
  action: (
    prev: ReferrerFormState,
    formData: FormData,
  ) => Promise<ReferrerFormState>;
  submitLabel: string;
  compact?: boolean;
  initial?: {
    name?: string;
    legalName?: string | null;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
    city?: string | null;
    country?: string | null;
    taxId?: string | null;
    commissionRate?: number | null;
    status?: string;
    notes?: string | null;
  };
};

const initialState: ReferrerFormState = undefined;

export function ReferrerForm({
  action,
  submitLabel,
  compact = false,
  initial,
}: ReferrerFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const sectionClass = compact
    ? "rounded-2xl bg-white p-4 shadow-[0_8px_24px_rgba(17,17,17,0.06)]"
    : "rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(17,17,17,0.06)] p-6";

  return (
    <form action={formAction} className={compact ? "space-y-5" : "space-y-8"}>
      <section className={sectionClass}>
        <p className="text-xs font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
          Identité
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field
            label="Nom *"
            name="name"
            required
            defaultValue={initial?.name}
            error={state?.errors?.name?.[0]}
          />
          <Field
            label="Raison sociale"
            name="legalName"
            defaultValue={initial?.legalName ?? undefined}
          />
          <Field
            label="Email"
            name="email"
            type="email"
            defaultValue={initial?.email ?? undefined}
            error={state?.errors?.email?.[0]}
          />
          <Field
            label="Téléphone"
            name="phone"
            defaultValue={initial?.phone ?? undefined}
          />
          <Field
            label="NINEA / RCCM"
            name="taxId"
            defaultValue={initial?.taxId ?? undefined}
          />
          <Field
            label="Commission (%)"
            name="commissionRate"
            defaultValue={
              initial?.commissionRate != null
                ? String(initial.commissionRate)
                : undefined
            }
          />
          <SelectField
            label="Statut"
            name="status"
            defaultValue={initial?.status ?? "ACTIVE"}
            options={REFERRER_STATUS_LABELS}
          />
        </div>
      </section>

      <section className={sectionClass}>
        <p className="text-xs font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
          Adresse
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field
              label="Adresse"
              name="address"
              defaultValue={initial?.address ?? undefined}
            />
          </div>
          <Field
            label="Ville"
            name="city"
            defaultValue={initial?.city ?? undefined}
          />
          <Field
            label="Pays"
            name="country"
            defaultValue={initial?.country ?? "Sénégal"}
          />
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-[var(--ink)]">
              Notes
            </label>
            <textarea
              name="notes"
              rows={compact ? 3 : 4}
              defaultValue={initial?.notes ?? undefined}
              className="w-full rounded-2xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>
      </section>

      {state?.message ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] disabled:opacity-60"
      >
        {pending ? "Enregistrement…" : submitLabel}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  defaultValue,
  error,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
  error?: string;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1.5 block text-sm font-medium text-[var(--ink)]"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
      />
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
    </div>
  );
}

function SelectField({
  label,
  name,
  defaultValue,
  options,
}: {
  label: string;
  name: string;
  defaultValue: string;
  options: Record<string, string>;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1.5 block text-sm font-medium text-[var(--ink)]"
      >
        {label}
      </label>
      <select
        id={name}
        name={name}
        defaultValue={defaultValue}
        className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
      >
        {Object.entries(options).map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );
}
