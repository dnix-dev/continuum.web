import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
}: {
  title: string;
  description: ReactNode;
  action?: ReactNode;
  /** An icon for a tile above the title; gives the card its roomier look. */
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center text-center",
        icon
          ? "rounded-[20px] border border-border bg-surface px-4 pt-8 pb-7 min-[720px]:px-6 min-[720px]:pt-11 min-[720px]:pb-10"
          : "gap-3 rounded-lg bg-surface px-6 py-12 shadow-sm",
        className,
      )}
    >
      {icon && (
        <span
          aria-hidden="true"
          className="mb-4 flex size-14 items-center justify-center rounded-[18px] bg-accent-soft text-accent ring-1 ring-accent/25 ring-inset [&_svg]:size-[26px]"
        >
          {icon}
        </span>
      )}
      <h2
        className={cn(
          "font-semibold",
          icon
            ? "text-[17px] font-bold tracking-[-0.01em]"
            : "text-[18px] leading-7",
        )}
      >
        {title}
      </h2>
      <p
        className={cn(
          "text-secondary",
          icon
            ? "mt-2 max-w-[440px] text-[14.5px] leading-[1.55]"
            : "max-w-sm text-body",
        )}
      >
        {description}
      </p>
      {action && (
        <div className={cn(icon ? "mt-5 w-full min-[720px]:w-auto" : "mt-2")}>
          {action}
        </div>
      )}
    </div>
  );
}
