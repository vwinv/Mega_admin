"use client";

import { useActionState } from "react";
import type { CareerFormState } from "@/app/actions/careers";
import {
  JOB_OFFER_KIND_LABELS,
  JOB_OFFER_STATUS_LABELS,
} from "@/lib/hr";

type JobOfferFormProps = {
  action: (
    prev: CareerFormState,
    formData: FormData,
  ) => Promise<CareerFormState>;
  submitLabel: string;
  initial?: {
    title?: string;
    slug?: string;
    kind?: string;
    status?: string;
    department?: string | null;
    location?: string | null;
    contractType?: string | null;
    excerpt?: string | null;
    description?: string;
    requirements?: string | null;
  };
};

const initialState: CareerFormState = undefined;

export function JobOfferForm({
  action,
  submitLabel,
  initial,
}: JobOfferFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium">Titre *</label>
          <input
            name="title"
            required
            defaultValue={initial?.title || ""}
            placeholder="Ex. Développeur Full Stack"
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Slug (URL site)</label>
          <input
            name="slug"
            defaultValue={initial?.slug || ""}
            placeholder="auto depuis le titre"
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Type *</label>
          <select
            name="kind"
            defaultValue={initial?.kind || "JOB"}
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          >
            {Object.entries(JOB_OFFER_KIND_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Statut *</label>
          <select
            name="status"
            defaultValue={initial?.status || "DRAFT"}
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          >
            {Object.entries(JOB_OFFER_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Département</label>
          <input
            name="department"
            defaultValue={initial?.department || ""}
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Lieu</label>
          <input
            name="location"
            defaultValue={initial?.location || "Dakar"}
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Contrat</label>
          <input
            name="contractType"
            defaultValue={initial?.contractType || ""}
            placeholder="CDI, freelance, partenariat…"
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium">Accroche</label>
          <input
            name="excerpt"
            defaultValue={initial?.excerpt || ""}
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium">Description *</label>
          <textarea
            name="description"
            required
            rows={8}
            defaultValue={initial?.description || ""}
            className="w-full rounded-2xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium">Profil / exigences</label>
          <textarea
            name="requirements"
            rows={5}
            defaultValue={initial?.requirements || ""}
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
