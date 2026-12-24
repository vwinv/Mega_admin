"use client";

import { useState } from "react";
import { createContractSigningLink } from "@/app/actions/contracts";
import { mailtoShareUrl, whatsappShareUrl } from "@/lib/billing";

type SigningLinkPanelProps = {
  contractId: string;
  signingUrl: string | null;
  partyEmail: string | null;
  partyPhone?: string | null;
  reference?: string;
  showCreatedBanner?: boolean;
};

export function SigningLinkPanel({
  contractId,
  signingUrl,
  partyEmail,
  partyPhone,
  reference = "",
  showCreatedBanner = false,
}: SigningLinkPanelProps) {
  const [copied, setCopied] = useState(false);
  const message = `Bonjour,\n\nMerci de signer votre contrat${reference ? ` ${reference}` : ""} MEGA via ce lien :\n${signingUrl || ""}\n\nMEGA SARL`;

  async function copyLink() {
    if (!signingUrl) return;
    await navigator.clipboard.writeText(signingUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="mt-5 space-y-3">
      {showCreatedBanner ? (
        <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          Lien de signature prêt — copiez-le ou envoyez-le au client.
        </p>
      ) : null}

      {signingUrl ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-3">
          <p className="break-all text-xs text-[var(--ink)]">{signingUrl}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={copyLink}
              className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-white"
            >
              {copied ? "Copié" : "Copier"}
            </button>
            <a
              href={mailtoShareUrl(
                partyEmail,
                `Signature contrat${reference ? ` ${reference}` : ""} — MEGA`,
                message,
              )}
              className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-white"
            >
              Envoyer par e-mail
            </a>
            <a
              href={whatsappShareUrl(partyPhone, message)}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-white"
            >
              WhatsApp
            </a>
            <a
              href={signingUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-white"
            >
              Ouvrir
            </a>
          </div>
        </div>
      ) : null}

      <form action={createContractSigningLink.bind(null, contractId)}>
        <button
          type="submit"
          className="w-full rounded-full border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-hover)]"
        >
          {signingUrl
            ? "Régénérer le lien de signature"
            : "Créer un lien de signature"}
        </button>
      </form>
    </div>
  );
}
