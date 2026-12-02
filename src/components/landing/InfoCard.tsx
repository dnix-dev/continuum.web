import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** The card shape shared by the info and step cards: surface, hairline, soft lift. */
export const CARD = "rounded-lg border border-border bg-surface shadow-card";

/** An icon tile, a bold title and a short paragraph, side by side. */
export function InfoCard({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className={cn(CARD, "flex h-full items-start gap-4 p-6")}>
      <span
        aria-hidden="true"
        className="flex size-[42px] shrink-0 items-center justify-center rounded-md bg-accent-soft text-accent [&_svg]:size-[22px] [&_svg]:stroke-2"
      >
        {icon}
      </span>
      <div className="min-w-0">
        <h3 className="text-[1.125rem] leading-snug font-bold text-balance">
          {title}
        </h3>
        <p className="mt-2 leading-[1.6] text-pretty text-secondary">
          {children}
        </p>
      </div>
    </div>
  );
}
