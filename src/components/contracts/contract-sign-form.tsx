"use client";

import { useActionState, useState } from "react";
import {
  signContractElectronically,
  type PublicSignState,
} from "@/app/actions/contracts";
import { SignatureCapture } from "@/components/signature-capture";

type ContractSignFormProps = {
  token: string;
  defaultName?: string;
};

const initialState: PublicSignState = undefined;

export function ContractSignForm({
  token,
  defaultName = "",
}: ContractSignFormProps) {
  const [state, formAction, pending] = useActionState(
    signContractElectronically,
    initialState,
  );
  const [signatureData, setSignatureData] = useState("");

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="token" value={token} />

      <div>
        <label
          htmlFor="signerName"
          className="mb-1.5 block text-sm font-medium text-[var(--ink)]"
        >
          Nom du signataire *
        </label>
        <input
          id="signerName"
          name="signerName"
          required
          defaultValue={defaultName}
          className="w-full rounded-full border border-[var(--border)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
        />
        {state?.errors?.signerName?.[0] ? (
          <p className="mt-1 text-xs text-red-600">{state.errors.signerName[0]}</p>
        ) : null}
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">Votre signature *</p>
        <SignatureCapture value={signatureData} onChange={setSignatureData} />
        {!signatureData ? (
          <p className="mt-2 text-xs text-amber-700">
            Dessinez ou importez votre signature pour continuer.
          </p>
        ) : null}
      </div>

      <label className="flex items-start gap-3 text-sm text-[var(--ink)]">
        <input type="checkbox" name="accept" required className="mt-1" />
        <span>
          J&apos;ai lu le contrat et je l&apos;accepte. Ma signature
          électronique a la même valeur qu&apos;une signature manuscrite.
        </span>
      </label>
      {state?.errors?.accept?.[0] ? (
        <p className="text-xs text-red-600">{state.errors.accept[0]}</p>
      ) : null}

      {state?.message ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending || !signatureData}
        className="w-full rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] disabled:opacity-60"
      >
        {pending ? "Signature en cours…" : "Signer le contrat"}
      </button>
    </form>
  );
}
