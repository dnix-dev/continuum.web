import { Poster } from "@/components/media/Poster";
import type { ReactNode } from "react";
import { DoneIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/**
 * A picture of a piece of the app: a card on a soft glow of the accent. It is
 * decoration, so it can't be used and isn't read out.
 */
export function PreviewCard({ children }: { children: ReactNode }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative w-full min-w-0 select-none"
    >
      <div className="absolute -inset-x-[30px] -inset-y-[26px] rounded-[40px] bg-[radial-gradient(60%_60%_at_50%_45%,color-mix(in_srgb,var(--accent)_16%,transparent),transparent_72%)]" />
      <div className="relative rounded-lg bg-surface p-3.5 shadow-(--shadow-demo) min-[720px]:p-[18px]">
        {children}
      </div>
    </div>
  );
}

/**
 * A cover, with a colour of its own behind it for while it loads or if there is
 * none. `className` sets its size and corners.
 */
export function Cover({
  src,
  colour,
  className,
}: {
  src?: string;
  /** A CSS background. */
  colour: string;
  className: string;
}) {
  return (
    <span
      style={{ background: colour }}
      className={cn(
        "block shrink-0 overflow-hidden shadow-(--shadow-demo-poster)",
        className,
      )}
    >
      {src && (
        // Without it, or when it fails, the colour behind shows.
        <Poster
          id={src}
          title=""
          src={src}
          fallback={null}
          className="aspect-auto size-full rounded-none bg-transparent"
        />
      )}
    </span>
  );
}

/** A ticked circle for something done, an open one for what comes next. */
export function Mark({ done }: { done: boolean }) {
  return done ? (
    <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-(--soft2) text-accent [&_svg]:size-3.5 [&_svg]:stroke-[2.4]">
      <DoneIcon />
    </span>
  ) : (
    <span className="size-[22px] shrink-0 rounded-full bg-surface shadow-[inset_0_0_0_1.5px_var(--accent)]" />
  );
}

export function NextTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center rounded-full bg-surface px-2.5 text-[11.5px] font-bold text-(--accent-strong) shadow-[inset_0_0_0_1px_var(--bord)]",
        // Pops in after the bar has filled.
        "transition-[scale,opacity] delay-[900ms] duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] motion-reduce:transition-none [[data-reveal=waiting]_&]:scale-50 [[data-reveal=waiting]_&]:opacity-0",
        className,
      )}
    >
      Next
    </span>
  );
}

export function Bar({
  percent,
  className,
}: {
  percent: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "block h-1.5 overflow-hidden rounded-[3px] bg-selected",
        className,
      )}
    >
      <span
        // Fills once its row is scrolled to (see Reveal).
        className="block h-full origin-left rounded-[3px] bg-accent transition-transform delay-300 duration-[900ms] ease-(--ease) motion-reduce:transition-none [[data-reveal=waiting]_&]:scale-x-0"
        style={{ width: `${percent}%` }}
      />
    </span>
  );
}
