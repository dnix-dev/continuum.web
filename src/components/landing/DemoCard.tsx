import type { ReactNode } from "react";
import { CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/**
 * The shell shared by the three demo cards in "Sound familiar?": a white
 * (surface) card with a hairline border and a soft, wide shadow. Every colour
 * is a token, so the accent, light and dark all follow the site.
 */
export function DemoCard({
  children,
  className,
  label,
}: {
  children: ReactNode;
  className?: string;
  /** Read out for the whole example, so its parts make sense together. */
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "w-full max-w-[540px] min-w-0 rounded-lg border border-border bg-surface p-5 shadow-card",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** The pill used for "Next" and "Watched": accent text on a soft accent tint. */
export function AccentPill({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-bold text-accent",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** A ticked circle: a soft accent disc with an accent check. */
export function DoneMark() {
  return (
    <span
      aria-hidden="true"
      className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent [&_svg]:size-3.5 [&_svg]:stroke-[2.6]"
    >
      <CheckIcon />
    </span>
  );
}

/** Where you are up to: an open ring in the accent colour. */
export function CurrentMark() {
  return (
    <span
      aria-hidden="true"
      className="size-[22px] shrink-0 rounded-full border-2 border-accent bg-surface"
    />
  );
}

/**
 * One line of a checklist. Done lines are quiet; the current one is the only
 * dark, bold line and is marked for screen readers.
 */
export function CheckItem({
  state,
  children,
  trailing,
}: {
  state: "done" | "current";
  children: ReactNode;
  trailing?: ReactNode;
}) {
  const current = state === "current";
  return (
    <li
      aria-current={current ? "step" : undefined}
      className="flex min-h-11 items-center gap-3 py-[9px]"
    >
      {current ? <CurrentMark /> : <DoneMark />}
      <span
        className={cn(
          "min-w-0 flex-1 text-body",
          current ? "font-semibold text-primary" : "text-muted",
        )}
      >
        {!current && <span className="sr-only">Done: </span>}
        {children}
      </span>
      {trailing}
    </li>
  );
}

/** The list that holds CheckItems, with hairlines between them. */
export function Checklist({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) {
  return (
    <ul aria-label={label} className="divide-y divide-border">
      {children}
    </ul>
  );
}
