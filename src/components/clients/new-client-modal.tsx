"use client";

import { useEffect, useId, useState } from "react";
import { createClient } from "@/app/actions/clients";
import { ClientForm } from "@/components/clients/client-form";

type NewClientModalProps = {
  triggerLabel?: string;
  triggerClassName?: string;
  triggerVariant?: "button" | "link";
};

export function NewClientModal({
  triggerLabel = "Nouveau client",
  triggerClassName,
  triggerVariant = "button",
}: NewClientModalProps) {
  const [open, setOpen] = useState(false);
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
        className={triggerClassName || defaultTriggerClass}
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
                  Clients
                </p>
                <h2
                  id={titleId}
                  className="mt-1 text-2xl font-extrabold tracking-tight text-[var(--ink)]"
                >
                  Nouveau client
                </h2>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Entreprise ou personne physique.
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

            <div className="max-h-[min(75vh,720px)] overflow-y-auto px-6 py-5">
              <ClientForm
                action={createClient}
                submitLabel="Créer le client"
                includePrimaryContact
                compact
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
