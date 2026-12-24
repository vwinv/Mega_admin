"use client";

import { useActionState } from "react";
import type { ProjectFormState } from "@/app/actions/projects";
import { PROJECT_STATUS_LABELS, toDateInput } from "@/lib/projects";

type Option = { id: string; name: string };

type ProjectFormProps = {
  action: (
    prev: ProjectFormState,
    formData: FormData,
  ) => Promise<ProjectFormState>;
  clients: Option[];
  contracts: Option[];
  users: Option[];
  submitLabel: string;
  initial?: {
    name?: string;
    description?: string | null;
    status?: string;
    clientId?: string | null;
    contractId?: string | null;
    managerId?: string | null;
    startDate?: Date | string | null;
    endDate?: Date | string | null;
    budget?: number | null;
  };
};

const initialState: ProjectFormState = undefined;

export function ProjectForm({
  action,
  clients,
  contracts,
  users,
  submitLabel,
  initial,
}: ProjectFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium">Nom *</label>
          <input
            name="name"
            required
            defaultValue={initial?.name || ""}
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Statut</label>
          <select
            name="status"
            defaultValue={initial?.status || "DRAFT"}
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          >
            {Object.entries(PROJECT_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Chef de projet</label>
          <select
            name="managerId"
            defaultValue={initial?.managerId || ""}
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          >
            <option value="">Non assigné</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Client</label>
          <select
            name="clientId"
            defaultValue={initial?.clientId || ""}
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          >
            <option value="">Aucun</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Contrat</label>
          <select
            name="contractId"
            defaultValue={initial?.contractId || ""}
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          >
            <option value="">Aucun</option>
            {contracts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Début</label>
          <input
            type="date"
            name="startDate"
            defaultValue={toDateInput(initial?.startDate)}
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Fin</label>
          <input
            type="date"
            name="endDate"
            defaultValue={toDateInput(initial?.endDate)}
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Budget (FCFA)</label>
          <input
            name="budget"
            type="number"
            min="0"
            defaultValue={initial?.budget ?? ""}
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium">Description</label>
          <textarea
            name="description"
            rows={4}
            defaultValue={initial?.description || ""}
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
        {pending ? "Enregistrement…" : submitLabel}
      </button>
    </form>
  );
}
