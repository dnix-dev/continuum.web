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
import { getContinueFrom } from "@/lib/getContinueFrom";
import { typeInfo } from "@/lib/mediaTypes";
import type { Entry, MediaItem } from "@/types/media";

/** How long "Marked" shows before the title moves on. */
const SHOWN_MS = 1000;

/** The chip at the end: what kind of marking it is. "Complete" has none. */
const KINDS = {
  watch: <EyeIcon />,
  read: <BookIcon />,
  listen: <HeadphonesIcon />,
  complete: null,
};

/**
 * A group page's "Mark watched" or "Mark read": the double check, the words,
 * and a chip for the kind at the right end. Solid for the title that is up
 * next, tinted for the others. A press says "Marked" for a second, then marks.
 */
export function GroupMarkButton({
  item,
  onMarkNext,
  primary,
}: {
  item: MediaItem;
  onMarkNext: (entry: Entry) => void;
  /** The title the group is up to. */
  primary: boolean;
}) {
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

  const next = getContinueFrom(item);
  if (!next) return null;
  const { done } = progressWords(item.type);
  const kind = KINDS[typeInfo(item.type).action];

  const press = () => {
    if (waiting.current) return;
    const run = () => onMarkNext(next);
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

  return (
    // Its own width decides how tightly the button is set.
    <span className="@container block w-full">
      <button
        type="button"
        onClick={press}
        aria-disabled={marked || undefined}
        aria-label={`Mark ${done}: ${item.title}`}
        className={cn(
          "flex h-10 w-full items-center gap-2.5 rounded-[12px] pr-1.5 pl-3.5 text-[14.5px] leading-none font-bold whitespace-nowrap transition-[background-color,translate,scale,box-shadow] duration-(--dur-fast) ease-(--ease) outline-none hover:-translate-y-px active:translate-y-0 active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100",
          "@max-[184px]:gap-1.5 @max-[184px]:pr-[5px] @max-[184px]:pl-2.5 @max-[184px]:text-[13.5px] @max-[166px]:gap-1 @max-[166px]:pr-1 @max-[166px]:pl-2 @max-[166px]:text-[12.5px] @max-[156px]:px-2",
          primary
            ? "bg-accent text-on-accent shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_4px_12px_color-mix(in_srgb,var(--accent)_32%,transparent)] hover:bg-accent-hover focus-visible:shadow-[inset_0_0_0_1.5px_var(--on-accent),0_0_0_3px_var(--ring)]"
            : "bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] text-accent-hover shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_26%,transparent)] hover:bg-[color-mix(in_srgb,var(--accent)_20%,transparent)] focus-visible:shadow-[0_0_0_3px_var(--ring)]",
        )}
      >
        <span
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
