"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { AuthUser } from "@/lib/definitions";
import { NAV_MODULES } from "@/lib/modules";

type SidebarProps = {
  user: AuthUser;
};

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();

  const items = NAV_MODULES.filter((m) => {
    if (!m.permission) return true;
    return user.permissions.includes(m.permission);
  });

  return (
    <aside className="mega-grid-dark flex w-[17.5rem] shrink-0 flex-col border-r border-[var(--panel-border)] print:hidden">
      <div className="flex items-center gap-3 border-b border-[var(--panel-border)] px-5 py-5">
        <img
          src="/assets/imagevertical.png"
          alt="MEGA"
          width={182}
          height={495}
          className="h-14 w-auto"
        />
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-white/40 uppercase">
            MEGA
          </p>
          <p className="text-lg font-extrabold tracking-tight text-white">
            Central
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {items.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={[
                "flex items-center justify-between gap-2 rounded-full px-4 py-2.5 text-sm transition-colors",
                active
                  ? "bg-[var(--accent)] font-semibold text-white"
                  : "text-white/75 hover:bg-white/[0.08] hover:text-white",
              ].join(" ")}
            >
              <span>{item.label}</span>
              {item.status === "soon" ? (
                <span className="text-[10px] tracking-wide text-white/35 uppercase">
                  bientôt
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[var(--panel-border)] px-5 py-4">
        <p className="text-sm font-semibold text-white">
          {user.firstName} {user.lastName}
        </p>
        <p className="mt-0.5 truncate text-xs text-white/45">{user.email}</p>
        <p className="mt-2 text-[10px] font-semibold tracking-[0.16em] text-[var(--accent)] uppercase">
          {user.roles.join(" · ")}
        </p>
      </div>
    </aside>
  );
}
