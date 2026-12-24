"use client";

import { useActionState } from "react";
import {
  updateJobApplication,
  type HrFormState,
} from "@/app/actions/hr";
import { JOB_APPLICATION_STATUS_LABELS } from "@/lib/hr";

type ApplicationStatusFormProps = {
  applicationId: string;
  status: string;
  notes: string | null;
};

const initialState: HrFormState = undefined;

export function ApplicationStatusForm({
  applicationId,
  status,
  notes,
}: ApplicationStatusFormProps) {
  const action = updateJobApplication.bind(null, applicationId);
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label className="mb-1.5 block text-sm font-medium">Statut</label>
        <select
          name="status"
          defaultValue={status}
          className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
        >
          {Object.entries(JOB_APPLICATION_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium">
          Notes internes
        </label>
        <textarea
          name="notes"
          rows={4}
          defaultValue={notes || ""}
          placeholder="Compte-rendu entretien, avis RH…"
          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
        />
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
        {pending ? "Enregistrement…" : "Enregistrer"}
      </button>
    </form>
  );
}
