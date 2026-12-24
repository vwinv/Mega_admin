"use client";

import { useActionState, useMemo, useState } from "react";
import type { ContractFormState } from "@/app/actions/contracts";

type ClientOption = {
  id: string;
  name: string;
  legalName: string | null;
  type: "COMPANY" | "INDIVIDUAL";
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  taxId: string | null;
  contacts: Array<{
    firstName: string;
    lastName: string;
    role: string | null;
    email: string | null;
    phone: string | null;
  }>;
};

type ReferrerOption = {
  id: string;
  name: string;
};

type ServiceContractFormProps = {
  action: (
    prev: ContractFormState,
    formData: FormData,
  ) => Promise<ContractFormState>;
  clients: ClientOption[];
  referrers: ReferrerOption[];
  submitLabel?: string;
  initial?: {
    clientId?: string;
    referrerId?: string | null;
    title?: string;
    partyName?: string | null;
    partyLegalForm?: string | null;
    partyAddress?: string | null;
    partyRccm?: string | null;
    partyNinea?: string | null;
    partyCni?: string | null;
    partyRepresentative?: string | null;
    partyPhone?: string | null;
    partyEmail?: string | null;
    objectDescription?: string | null;
    referenceDocs?: string | null;
    amount?: number | null;
    validationDays?: number | null;
    startDate?: Date | string | null;
    endDate?: Date | string | null;
    notes?: string | null;
  };
};

const initialState: ContractFormState = undefined;

function toDateInput(value?: Date | string | null) {
  if (!value) return undefined;
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return undefined;
  return d.toISOString().slice(0, 10);
}

export function ServiceContractForm({
  action,
  clients,
  referrers,
  submitLabel = "Créer le brouillon",
  initial,
}: ServiceContractFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const [clientId, setClientId] = useState(
    initial?.clientId || clients[0]?.id || "",
  );

  const selected = useMemo(
    () => clients.find((c) => c.id === clientId),
    [clients, clientId],
  );

  const primary = selected?.contacts[0];
  const isIndividual = selected?.type === "INDIVIDUAL";
  const useClientDefaults = !initial || clientId !== initial.clientId;
  const defaults = {
    partyName: useClientDefaults
      ? selected?.legalName || selected?.name || ""
      : initial?.partyName || "",
    partyAddress: useClientDefaults
      ? [selected?.address, selected?.city, selected?.country]
          .filter(Boolean)
          .join(", ")
      : initial?.partyAddress || "",
    partyNinea: useClientDefaults
      ? selected?.taxId || ""
      : initial?.partyNinea || "",
    partyCni: useClientDefaults
      ? selected?.taxId || ""
      : initial?.partyCni || "",
    partyRepresentative: useClientDefaults
      ? primary
        ? `${primary.firstName} ${primary.lastName}${primary.role ? ` — ${primary.role}` : ""}`
        : ""
      : initial?.partyRepresentative || "",
    partyPhone: useClientDefaults
      ? selected?.phone || primary?.phone || ""
      : initial?.partyPhone || "",
    partyEmail: useClientDefaults
      ? selected?.email || primary?.email || ""
      : initial?.partyEmail || "",
    title: useClientDefaults
      ? selected
        ? `Prestation de services numériques — ${selected.name}`
        : "Prestation de services numériques"
      : initial?.title || "",
  };

  return (
    <form action={formAction} className="space-y-5">
      <section className="rounded-2xl bg-white p-4 shadow-[0_8px_24px_rgba(17,17,17,0.06)]">
        <p className="text-xs font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
          Contrat
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-[var(--ink)]">
              Client *
            </label>
            <select
              name="clientId"
              required
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            >
              {clients.length === 0 ? (
                <option value="">Aucun client</option>
              ) : null}
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {state?.errors?.clientId?.[0] ? (
              <p className="mt-1 text-xs text-red-600">
                {state.errors.clientId[0]}
              </p>
            ) : null}
          </div>
          <Field
            key={`title-${clientId}-${useClientDefaults}`}
            label="Titre *"
            name="title"
            required
            defaultValue={defaults.title}
            error={state?.errors?.title?.[0]}
          />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--ink)]">
              Apporteur d&apos;affaires (optionnel)
            </label>
            <select
              name="referrerId"
              defaultValue={initial?.referrerId || ""}
              className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            >
              <option value="">Aucun</option>
              {referrers.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-white p-4 shadow-[0_8px_24px_rgba(17,17,17,0.06)]">
        <p className="text-xs font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
          Partie client (modèle contrat_service)
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field
            key={`partyName-${clientId}-${useClientDefaults}`}
            label="Dénomination / Nom *"
            name="partyName"
            required
            defaultValue={defaults.partyName}
            error={state?.errors?.partyName?.[0]}
          />
          {isIndividual ? (
            <input type="hidden" name="partyLegalForm" value="Personne physique" />
          ) : (
            <Field
              label="Forme juridique"
              name="partyLegalForm"
              defaultValue={initial?.partyLegalForm ?? undefined}
            />
          )}
          <div className="sm:col-span-2">
            <Field
              key={`partyAddress-${clientId}-${useClientDefaults}`}
              label={isIndividual ? "Adresse" : "Siège social / Adresse"}
              name="partyAddress"
              defaultValue={defaults.partyAddress}
            />
          </div>
          {isIndividual ? (
            <Field
              key={`partyCni-${clientId}-${useClientDefaults}`}
              label="N° CNI *"
              name="partyCni"
              required
              defaultValue={defaults.partyCni}
            />
          ) : (
            <>
              <Field
                label="RCCM"
                name="partyRccm"
                defaultValue={initial?.partyRccm ?? undefined}
              />
              <Field
                key={`partyNinea-${clientId}-${useClientDefaults}`}
                label="NINEA"
                name="partyNinea"
                defaultValue={defaults.partyNinea}
              />
              <Field
                key={`partyRep-${clientId}-${useClientDefaults}`}
                label="Représenté(e) par (nom et fonction)"
                name="partyRepresentative"
                defaultValue={defaults.partyRepresentative}
              />
            </>
          )}
          <Field
            key={`partyPhone-${clientId}-${useClientDefaults}`}
            label="Téléphone"
            name="partyPhone"
            defaultValue={defaults.partyPhone}
          />
          <Field
            key={`partyEmail-${clientId}-${useClientDefaults}`}
            label="E-mail"
            name="partyEmail"
            type="email"
            defaultValue={defaults.partyEmail}
            error={state?.errors?.partyEmail?.[0]}
          />
        </div>
      </section>

      <section className="rounded-2xl bg-white p-4 shadow-[0_8px_24px_rgba(17,17,17,0.06)]">
        <p className="text-xs font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
          Mission &amp; conditions
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-[var(--ink)]">
              Objet du contrat *
            </label>
            <textarea
              name="objectDescription"
              required
              rows={3}
              defaultValue={initial?.objectDescription ?? undefined}
              placeholder="Ex. Conception et développement d’un site web vitrine…"
              className="w-full rounded-2xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
            />
            {state?.errors?.objectDescription?.[0] ? (
              <p className="mt-1 text-xs text-red-600">
                {state.errors.objectDescription[0]}
              </p>
            ) : null}
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-[var(--ink)]">
              Documents de référence
            </label>
            <textarea
              name="referenceDocs"
              rows={2}
              defaultValue={initial?.referenceDocs ?? undefined}
              placeholder="Devis, cahier des charges, proposition commerciale, bon de commande…"
              className="w-full rounded-2xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
          <Field
            label="Montant (FCFA)"
            name="amount"
            defaultValue={
              initial?.amount != null ? String(initial.amount) : undefined
            }
          />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--ink)]">
              Délai de validation
            </label>
            <select
              name="validationDays"
              defaultValue={String(initial?.validationDays || 14)}
              className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            >
              <option value="7">7 jours</option>
              <option value="14">14 jours</option>
            </select>
          </div>
          <Field
            label="Date de début"
            name="startDate"
            type="date"
            defaultValue={toDateInput(initial?.startDate)}
          />
          <Field
            label="Échéance"
            name="endDate"
            type="date"
            defaultValue={toDateInput(initial?.endDate)}
          />
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-[var(--ink)]">
              Notes
            </label>
            <textarea
              name="notes"
              rows={2}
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
        disabled={pending || clients.length === 0}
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
