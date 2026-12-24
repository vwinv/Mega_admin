import type { ReactNode } from "react";
import { logout } from "@/app/actions/auth";

type HeaderProps = {
  title: ReactNode;
  subtitle?: string;
};

export function Header({ title, subtitle }: HeaderProps) {
  return (
    <header className="flex items-start justify-between gap-4 px-6 py-6 print:hidden sm:px-8 lg:px-10">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-2 max-w-xl text-sm text-[var(--muted)] sm:text-base">
            {subtitle}
          </p>
        ) : null}
      </div>
      <form action={logout}>
        <button
          type="submit"
          className="rounded-full bg-[var(--panel)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent)]"
        >
          Déconnexion
        </button>
      </form>
    </header>
  );
}
