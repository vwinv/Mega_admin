"use client";

import { useState } from "react";
import {
  invoiceShareUrl,
  mailtoShareUrl,
  quoteShareUrl,
  quoteSigningUrl,
  whatsappShareUrl,
} from "@/lib/billing";

type SharePanelProps = {
  kind: "quote" | "invoice" | "quote-sign";
  token: string | null;
  clientEmail?: string | null;
  clientPhone?: string | null;
  reference: string;
  title: string;
  ensureAction?: (formData?: FormData) => void | Promise<void>;
  ensureLabel?: string;
};

function resolveUrl(
  kind: SharePanelProps["kind"],
  token: string | null,
): string | null {
  if (!token) return null;
  if (kind === "quote") return quoteShareUrl(token);
  if (kind === "invoice") return invoiceShareUrl(token);
  return quoteSigningUrl(token);
}

export function SharePanel({
  kind,
  token,
  clientEmail,
  clientPhone,
  reference,
  title,
  ensureAction,
  ensureLabel = "Générer le lien de partage",
}: SharePanelProps) {
  const [copied, setCopied] = useState(false);
  const url = resolveUrl(kind, token);

  const label =
    kind === "invoice"
      ? "facture"
      : kind === "quote-sign"
        ? "lien de bon pour accord du devis"
        : "devis";
  const message =
    kind === "quote-sign"
      ? `Bonjour,\n\nMerci de valider votre devis ${reference} — ${title} via ce lien (bon pour accord) :\n\n${url || ""}\n\nMEGA SARL`
      : `Bonjour,\n\nVoici votre ${label} ${reference} — ${title}.\n\n${url || ""}\n\nMEGA SARL`;
  const subject =
    kind === "quote-sign"
      ? `Bon pour accord — Devis ${reference} — MEGA`
      : `${kind === "invoice" ? "Facture" : "Devis"} ${reference} — MEGA`;

  async function copy() {
    if (!url) return;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-3">
      {!url ? (
        ensureAction ? (
          <form action={ensureAction}>
            <button
              type="submit"
              className="w-full rounded-full border border-[var(--border)] px-4 py-2.5 text-sm font-semibold hover:bg-[var(--surface-hover)]"
            >
              {ensureLabel}
            </button>
          </form>
        ) : (
          <p className="text-sm text-[var(--muted)]">Aucun lien disponible.</p>
        )
      ) : (
        <>
          <p className="break-all rounded-2xl border border-[var(--border)] bg-[var(--background)] p-3 text-xs">
            {url}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={copy}
              className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--surface-hover)]"
            >
              {copied ? "Copié" : "Copier"}
            </button>
            <a
              href={mailtoShareUrl(clientEmail, subject, message)}
              className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--surface-hover)]"
            >
              Envoyer par e-mail
            </a>
            <a
              href={whatsappShareUrl(clientPhone, message)}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-white"
            >
              WhatsApp
            </a>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--surface-hover)]"
            >
              Ouvrir
            </a>
          </div>
        </>
      )}
    </div>
  );
}
