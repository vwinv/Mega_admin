"use client";

import { useActionState, useState } from "react";
import { login } from "@/app/actions/auth";
import type { LoginFormState } from "@/lib/definitions";

const initialState: LoginFormState = undefined;

export function LoginForm() {
  const [state, action, pending] = useActionState(login, initialState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={action} className="space-y-5">
      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-sm font-medium text-white/90"
        >
          Email professionnel
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue="admin@mega.local"
          className="w-full rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-[var(--accent)] focus:bg-white/10"
          placeholder="vous@mega-sn.com"
        />
        {state?.errors?.email ? (
          <p className="mt-2 text-xs text-red-300">{state.errors.email[0]}</p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-sm font-medium text-white/90"
        >
          Mot de passe
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            className="w-full rounded-full border border-white/15 bg-white/5 px-5 py-3 pr-16 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-[var(--accent)] focus:bg-white/10"
            placeholder="••••••••"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute top-1/2 right-4 -translate-y-1/2 text-xs font-medium text-white/55 transition hover:text-white"
          >
            {showPassword ? "Masquer" : "Voir"}
          </button>
        </div>
        {state?.errors?.password ? (
          <p className="mt-2 text-xs text-red-300">{state.errors.password[0]}</p>
        ) : null}
      </div>

      {state?.message ? (
        <p className="rounded-2xl border border-red-400/30 bg-red-500/15 px-4 py-3 text-sm text-red-100">
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-[var(--accent)] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] disabled:opacity-60"
      >
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
