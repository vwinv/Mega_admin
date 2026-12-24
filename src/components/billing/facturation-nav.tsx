import Link from "next/link";

const TABS = [
  { href: "/facturation", label: "Vue d’ensemble", exact: true },
  { href: "/facturation/devis", label: "Devis" },
  { href: "/facturation/factures", label: "Factures" },
  { href: "/facturation/recus", label: "Reçus" },
] as const;

export function FacturationNav({ current }: { current: string }) {
  return (
    <nav className="flex flex-wrap gap-2">
      {TABS.map((tab) => {
        const active =
          "exact" in tab && tab.exact
            ? current === tab.href
            : current === tab.href || current.startsWith(`${tab.href}/`);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={
              active
                ? "rounded-full bg-[var(--panel)] px-4 py-2 text-sm font-semibold text-white"
                : "rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-hover)]"
            }
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
