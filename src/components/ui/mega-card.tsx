import type { ReactNode } from "react";

export type MegaCardTone = "white";

export function cardTone(_index?: number): MegaCardTone {
  return "white";
}

export function isLightCardTone(_tone?: MegaCardTone) {
  return true;
}

export function MegaCard({
  as: Tag = "div",
  className = "",
  children,
}: {
  tone?: MegaCardTone | string;
  as?: "div" | "section" | "article";
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tag
      className={`rounded-[1.75rem] bg-white text-[var(--ink)] shadow-[0_8px_30px_rgba(17,17,17,0.06)] [&_.mega-card-muted]:text-[var(--muted)] [&_.mega-card-rule]:border-[var(--border)] ${className}`.trim()}
    >
      {children}
    </Tag>
  );
}
