"use client";

import { useActionState } from "react";
import {
  updateGedDocument,
  type DocumentFormState,
} from "@/app/actions/documents";
import { GED_CATEGORY_LABELS, GED_STATUS_LABELS } from "@/lib/documents";

type Option = { id: string; name: string };

const initialState: DocumentFormState = undefined;

export function GedMetaForm({
  documentId,
  clients,
  contracts,
  initial,
}: {
  documentId: string;
  clients: Option[];
  contracts: Option[];
  initial: {
    title: string;
    category: string;
    status: string;
    description: string | null;
    tags: string | null;
    clientId: string | null;
    contractId: string | null;
  };
}) {
  const action = updateGedDocument.bind(null, documentId);
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-3">
      <input
        name="title"
        required
        defaultValue={initial.title}
        className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <select
          name="category"
          defaultValue={initial.category}
          className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
        >
          {Object.entries(GED_CATEGORY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select
          name="status"
          defaultValue={initial.status}
          className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
        >
          {Object.entries(GED_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select
          name="clientId"
          defaultValue={initial.clientId || ""}
          className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
        >
          <option value="">Aucun client</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          name="contractId"
          defaultValue={initial.contractId || ""}
          className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
        >
          <option value="">Aucun contrat</option>
          {contracts.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <input
        name="tags"
        defaultValue={initial.tags || ""}
        placeholder="Tags"
        className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
      />
      <textarea
        name="description"
        rows={3}
        defaultValue={initial.description || ""}
        className="w-full rounded-2xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
      />
      {state?.message ? (
        <p className="text-sm text-red-700">{state.message}</p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
      >
        {pending ? "Enregistrement…" : "Enregistrer"}
      </button>
    </form>
  );
}
