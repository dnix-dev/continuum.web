"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookIcon,
  CheckIcon,
  DoneIcon,
  EyeIcon,
  HeadphonesIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { progressWords } from "@/lib/entries";
import { typeInfo } from "@/lib/mediaTypes";
import type { MediaType } from "@/types/media";

/** How long "Marked" shows before the title moves on. */
const SHOWN_MS = 1000;

/** The chip at the end: what kind of marking it is. "Complete" has none. */
const KINDS = {
  watch: <EyeIcon />,
  read: <BookIcon />,
  listen: <HeadphonesIcon />,
  complete: null,
};

const SIZES = {
  row: "h-10 rounded-[12px]",
  // Under 720px it is the page's main action: a size up all round.
  tile: "h-[46px] rounded-[14px] min-[720px]:h-[52px] max-[720px]:h-14 max-[720px]:rounded-[16px] max-[720px]:pr-2.5 max-[720px]:pl-4 max-[720px]:text-[16.5px] max-[720px]:[&>[data-chip]]:size-9 max-[720px]:[&>[data-chip]]:rounded-[11px] max-[720px]:[&>[data-chip]_svg]:size-5 max-[720px]:[&>[data-check]_svg]:size-6",
  card: "h-[46px] rounded-[12px] min-[720px]:h-10",
};

/**
 * A press shows "Marked" for a second, then marks; leaving the page in that
 * second still marks.
 */
export function useMarkDelay(onMark: () => void) {
  const [marked, setMarked] = useState(false);
  // The mark that is waiting, so leaving the page can't lose it.
  const waiting = useRef<{ run: () => void; timer: number } | null>(null);

  useEffect(
    () => () => {
      const pending = waiting.current;
      if (!pending) return;
      waiting.current = null;
      window.clearTimeout(pending.timer);
      pending.run();
    },
    [],
  );

  const press = () => {
    if (waiting.current) return;
    const run = onMark;
    setMarked(true);
    waiting.current = {
      run,
      timer: window.setTimeout(() => {
        waiting.current = null;
        setMarked(false);
        run();
      }, SHOWN_MS),
    };
  };

  return { marked, press };
}

/**
 * "Mark watched" or "Mark read": the double check, the words, and a chip for
 * the kind at the right end. Solid when it is the next thing to do, tinted
 * otherwise. A press says "Marked" for a second, then marks.
 */
export function MarkButton({
  type,
  onMark,
  label,
  primary,
  size = "row",
  className,
}: {
  type: MediaType;
  onMark: () => void;
  /** The name for screen readers, with what is being marked. */
  label: string;
  primary: boolean;
  /** As tall as what it sits in: a group row, a title's tiles or a film card. */
  size?: keyof typeof SIZES;
  /** For the width of the space it sits in. */
  className?: string;
}) {
  const { marked, press } = useMarkDelay(onMark);
  const { done } = progressWords(type);
  const kind = KINDS[typeInfo(type).action];

  return (
    // Its own width decides how tightly the button is set.
    <span className={cn("@container block w-full", className)}>
      <button
        type="button"
        onClick={press}
        aria-disabled={marked || undefined}
        aria-label={label}
        className={cn(
          "flex w-full items-center gap-2.5 pr-1.5 pl-3.5 text-[14.5px] leading-none font-bold whitespace-nowrap transition-[background-color,translate,scale,box-shadow] duration-(--dur-fast) ease-(--ease) outline-none hover:-translate-y-px active:translate-y-0 active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100",
          "@max-[184px]:gap-1.5 @max-[184px]:pr-[5px] @max-[184px]:pl-2.5 @max-[184px]:text-[13.5px] @max-[166px]:gap-1 @max-[166px]:pr-1 @max-[166px]:pl-2 @max-[166px]:text-[12.5px] @max-[156px]:px-2",
          SIZES[size],
          primary
            ? "bg-accent text-on-accent shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_4px_12px_color-mix(in_srgb,var(--accent)_32%,transparent)] hover:bg-accent-hover focus-visible:shadow-[inset_0_0_0_1.5px_var(--on-accent),0_0_0_3px_var(--ring)]"
            : "bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] text-accent-hover shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_26%,transparent)] hover:bg-[color-mix(in_srgb,var(--accent)_20%,transparent)] focus-visible:shadow-[0_0_0_3px_var(--ring)]",
        )}
      >
        <span
          data-check
          aria-hidden="true"
          className={cn(
            "inline-flex shrink-0 @max-[128px]:hidden [&_svg]:size-5 [&_svg]:stroke-[2.3] @max-[184px]:[&_svg]:size-[18px] @max-[166px]:[&_svg]:size-4",
            !primary && "text-accent",
          )}
        >
          {marked ? <CheckIcon /> : <DoneIcon />}
        </span>
        <span className="flex-1 text-center">
          {marked ? "Marked" : `Mark ${done}`}
        </span>
        {kind && (
          <span
            data-chip
            aria-hidden="true"
            className={cn(
              "grid size-7 shrink-0 place-items-center rounded-[9px] @max-[184px]:size-[26px] @max-[166px]:size-6 @max-[156px]:hidden [&_svg]:size-[17px] [&_svg]:stroke-[2.1] @max-[166px]:[&_svg]:size-[15px]",
              primary
                ? "bg-[color-mix(in_srgb,var(--on-accent)_20%,transparent)] text-on-accent"
                : "bg-surface text-accent shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_26%,transparent)]",
              // Kept in place while it says "Marked", so nothing moves.
              marked && "invisible",
            )}
          >
            {kind}
          </span>
        )}
      </button>
      <span role="status" className="sr-only">
        {marked ? "Marked" : ""}
      </span>
    </span>
  );
}
