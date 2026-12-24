"use client";

import { useActionState, useState, type ChangeEvent } from "react";
import type { ClientFormState } from "@/app/actions/clients";
import {
  CLIENT_STATUS_LABELS,
  CLIENT_TYPE_LABELS,
  type ClientTypeKey,
} from "@/lib/clients";

type ClientFormProps = {
  action: (
    prev: ClientFormState,
    formData: FormData,
  ) => Promise<ClientFormState>;
  submitLabel: string;
  includePrimaryContact?: boolean;
  compact?: boolean;
  initial?: {
    name?: string;
    legalName?: string | null;
    type?: string;
    status?: string;
    email?: string | null;
    phone?: string | null;
    website?: string | null;
    taxId?: string | null;
    address?: string | null;
    city?: string | null;
    country?: string | null;
    notes?: string | null;
  };
};

const initialState: ClientFormState = undefined;

export function ClientForm({
  action,
  submitLabel,
  includePrimaryContact = false,
  compact = false,
  initial,
}: ClientFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const [clientType, setClientType] = useState<ClientTypeKey>(
    (initial?.type as ClientTypeKey) || "COMPANY",
  );
  const isCompany = clientType === "COMPANY";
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
          <SelectField
            label="Type de client *"
            name="type"
            value={clientType}
            onChange={(value) => setClientType(value as ClientTypeKey)}
            options={CLIENT_TYPE_LABELS}
          />
          <SelectField
            label="Statut"
            name="status"
            defaultValue={initial?.status ?? "ACTIVE"}
            options={CLIENT_STATUS_LABELS}
          />
          <Field
            label={isCompany ? "Nom commercial *" : "Nom complet *"}
            name="name"
            required
            defaultValue={initial?.name}
            error={state?.errors?.name?.[0]}
          />
          {isCompany ? (
            <Field
              label="Raison sociale"
              name="legalName"
              defaultValue={initial?.legalName ?? undefined}
            />
          ) : (
            <input type="hidden" name="legalName" value="" />
          )}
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
          {isCompany ? (
            <>
              <Field
                label="Site web"
                name="website"
                defaultValue={initial?.website ?? undefined}
              />
              <Field
                label="NINEA / RCCM"
                name="taxId"
                defaultValue={initial?.taxId ?? undefined}
              />
            </>
          ) : (
            <>
              <input type="hidden" name="website" value="" />
              <input type="hidden" name="taxId" value="" />
            </>
          )}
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

      {includePrimaryContact && isCompany ? (
        <section className={sectionClass}>
          <p className="text-xs font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
            Contact principal (optionnel)
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Prénom" name="contactFirstName" />
            <Field label="Nom" name="contactLastName" />
            <Field
              label="Email"
              name="contactEmail"
              type="email"
              error={state?.errors?.contactEmail?.[0]}
            />
            <Field label="Téléphone" name="contactPhone" />
            <Field label="Rôle" name="contactRole" />
          </div>
        </section>
      ) : null}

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
  value,
  onChange,
  options,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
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
        {...(onChange
          ? {
              value,
              onChange: (event: ChangeEvent<HTMLSelectElement>) =>
                onChange(event.target.value),
            }
          : { defaultValue })}
        className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
      >
        {Object.entries(options).map(([optionValue, text]) => (
          <option key={optionValue} value={optionValue}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );
}
