import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function EmptyState({
  title,
  description,
  action,
  icon,
  badge,
  footer,
  descriptionClassName,
  tone = "accent",
  className,
}: {
  title: string;
  description: ReactNode;
  action?: ReactNode;
  /** An icon for a tile above the title; gives the card its roomier look. */
  icon?: ReactNode;
  /** Extra classes for the description, such as keeping it on one line. */
  descriptionClassName?: string;
  /** A note under the action, such as a tip. */
  footer?: ReactNode;
  /** A small round badge on the tile's corner; makes the tile larger. */
  badge?: ReactNode;
  /** `neutral` is for a state the person chose, not one to act on. */
  tone?: "accent" | "neutral";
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
          className={cn(
            "relative mb-5 flex items-center justify-center ring-1 ring-inset",
            badge
              ? "size-[72px] rounded-[22px] [&_svg]:size-8"
              : "mb-4 size-14 rounded-[18px] [&_svg]:size-[26px]",
            tone === "accent"
              ? "bg-accent-soft text-accent ring-accent/25"
              : "bg-hover text-muted ring-border",
          )}
        >
          {icon}
          {badge && (
            <span
              className={cn(
                "absolute -right-1.5 -bottom-1.5 flex size-[26px] items-center justify-center rounded-full bg-surface ring-1 ring-inset [&_svg]:size-3.5",
                tone === "accent"
                  ? "text-accent ring-accent/25"
                  : "text-muted ring-border",
              )}
            >
              {badge}
            </span>
          )}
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
          descriptionClassName,
        )}
      >
        {description}
      </p>
      {action && (
        <div className={cn(icon ? "mt-5 w-full min-[720px]:w-auto" : "mt-2")}>
          {action}
        </div>
      )}
      {footer && (
        <div className="mt-6 w-full max-w-[520px] min-[720px]:w-auto min-[720px]:max-w-full">
          {footer}
        </div>
      )}
    </div>
  );
}
