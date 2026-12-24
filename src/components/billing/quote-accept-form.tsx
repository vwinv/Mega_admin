"use client";

import { useActionState } from "react";
import {
  acceptQuoteElectronically,
  type PublicSignState,
} from "@/app/actions/billing";

const initialState: PublicSignState = undefined;

export function QuoteAcceptForm({
  token,
  defaultName = "",
}: {
  token: string;
  defaultName?: string;
}) {
  const [state, formAction, pending] = useActionState(
    acceptQuoteElectronically,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="token" value={token} />

      <div>
        <label className="mb-1.5 block text-sm font-medium">
          Nom *
        </label>
        <input
          name="signerName"
          required
          defaultValue={defaultName}
          className="w-full rounded-full border border-[var(--border)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
        />
      </div>

      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="accept" required className="mt-1" />
        <span>
          J&apos;ai lu le devis et je donne mon <strong>bon pour accord</strong>.
          Un contrat me sera ensuite transmis pour signature.
        </span>
      </label>

      {state?.message ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white disabled:opacity-60"
      >
        {pending ? "Validation…" : "Bon pour accord"}
      </button>
    </form>
  );
}
