"use client";

import { useActionState } from "react";
import {
  addGedVersion,
  type DocumentFormState,
} from "@/app/actions/documents";

const initialState: DocumentFormState = undefined;

export function GedVersionForm({ documentId }: { documentId: string }) {
  const action = addGedVersion.bind(null, documentId);
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-3">
      <input
        name="file"
        type="file"
        required
        accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx"
        className="w-full text-sm"
      />
      {state?.message ? (
        <p className="text-sm text-red-700">{state.message}</p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold hover:bg-[var(--surface-hover)] disabled:opacity-60"
      >
        {pending ? "Envoi…" : "Nouvelle version"}
      </button>
    </form>
  );
}
