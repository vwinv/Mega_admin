"use client";

import { useEffect, useId, useState } from "react";
import { createServiceContract } from "@/app/actions/contracts";
import { ServiceContractForm } from "@/components/contracts/service-contract-form";
import { CONTRACT_TYPE_LABELS } from "@/lib/contracts";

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

type ReferrerOption = { id: string; name: string };

type NewContractModalProps = {
  clients: ClientOption[];
  referrers: ReferrerOption[];
  triggerLabel?: string;
  triggerVariant?: "button" | "link";
};

export function NewContractModal({
  clients,
  referrers,
  triggerLabel = "Nouveau contrat",
  triggerVariant = "button",
}: NewContractModalProps) {
  const [open, setOpen] = useState(false);
  const [contractType, setContractType] = useState<"SERVICE" | "OTHER">(
    "SERVICE",
  );
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [open]);

  const defaultTriggerClass =
    triggerVariant === "link"
      ? "font-semibold text-[var(--accent)]"
      : "inline-flex items-center justify-center rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)]";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={defaultTriggerClass}
      >
        {triggerLabel}
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:items-center sm:p-6">
          <button
            type="button"
            aria-label="Fermer"
            className="absolute inset-0 bg-black/50"
            onClick={() => setOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative z-10 my-4 w-full max-w-3xl rounded-[1.75rem] bg-white shadow-[0_16px_50px_rgba(17,17,17,0.12)]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] px-6 py-5">
              <div>
                <p className="text-xs font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
                  Contrats
                </p>
                <h2
                  id={titleId}
                  className="mt-1 text-2xl font-extrabold tracking-tight text-[var(--ink)]"
                >
                  Nouveau contrat
                </h2>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Crée un brouillon. La signature (lien ou physique) se gère
                  ensuite sur la fiche contrat.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full border border-[var(--border)] px-3 py-1.5 text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-hover)]"
              >
                Fermer
              </button>
            </div>

            <div className="max-h-[min(80vh,780px)] overflow-y-auto px-6 py-5">
              <div className="mb-5">
                <label className="mb-1.5 block text-sm font-medium text-[var(--ink)]">
                  Type de contrat
                </label>
                <select
                  value={contractType}
                  onChange={(e) =>
                    setContractType(
                      e.target.value === "SERVICE" ? "SERVICE" : "OTHER",
                    )
                  }
                  className="w-full rounded-full border border-[var(--border)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                >
                  <option value="SERVICE">
                    {CONTRACT_TYPE_LABELS.SERVICE}
                  </option>
                  <option value="OTHER" disabled>
                    {CONTRACT_TYPE_LABELS.REFERRAL} (modèle à venir)
                  </option>
                  <option value="OTHER" disabled>
                    {CONTRACT_TYPE_LABELS.MAINTENANCE} (modèle à venir)
                  </option>
                  <option value="OTHER" disabled>
                    {CONTRACT_TYPE_LABELS.EMPLOYMENT} (futur)
                  </option>
                </select>
              </div>

              {contractType === "SERVICE" ? (
                <ServiceContractForm
                  action={createServiceContract}
                  clients={clients}
                  referrers={referrers}
                />
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
