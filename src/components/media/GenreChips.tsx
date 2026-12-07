"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

const GAP = 6;
/** Room kept for the "+N" chip when some genres don't fit. */
const MORE_WIDTH = 52;

/**
 * Genres on one row: as many as fit, then a "+N" chip that opens the rest. Give
 * it a `key` of the genres, so a new title is measured afresh.
 */
export function GenreChips({ genres }: { genres: string[] }) {
  const row = useRef<HTMLUListElement>(null);
  // Each chip's width, measured while all are drawn.
  const widths = useRef<number[]>([]);
  const [fit, setFit] = useState(genres.length);
  const [expanded, setExpanded] = useState(false);

  useLayoutEffect(() => {
    const element = row.current;
    if (!element) return;
    const measure = () => {
      const room = element.clientWidth;
      // Not drawn at the moment (a phone), so nothing to fit.
      if (!room) return;
      if (widths.current.length !== genres.length) {
        widths.current = [...element.children]
          .slice(0, genres.length)
          .map((chip) => (chip as HTMLElement).offsetWidth);
      }
      const used = (count: number) =>
        widths.current.slice(0, count).reduce((sum, w) => sum + w, 0) +
        GAP * Math.max(0, count - 1);
      if (used(genres.length) <= room) return setFit(genres.length);
      let count = genres.length - 1;
      while (count > 0 && used(count) + GAP + MORE_WIDTH > room) count--;
      setFit(count);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [genres]);

  const hidden = genres.length - fit;
  const shown = expanded ? genres : genres.slice(0, fit);
  const chip =
    "inline-flex h-7 shrink-0 items-center rounded-full px-[11px] text-[12.5px] font-semibold whitespace-nowrap";

  return (
    <ul
      ref={row}
      aria-label="Genres"
      className={cn(
        "mt-2.5 flex gap-1.5 max-[720px]:hidden",
        expanded ? "flex-wrap" : "h-7 overflow-hidden",
      )}
    >
      {shown.map((genre) => (
        <li
          key={genre}
          className={cn(chip, "bg-accent-soft text-accent-hover")}
        >
          {genre}
        </li>
      ))}
      {hidden > 0 && (
        <li className="flex">
          <button
            type="button"
            aria-expanded={expanded}
            aria-label={
              expanded
                ? "Show fewer genres"
                : `Show ${hidden} more ${hidden === 1 ? "genre" : "genres"}`
            }
            title={expanded ? undefined : genres.slice(fit).join(", ")}
            onClick={() => setExpanded(!expanded)}
            className={cn(
              chip,
              "bg-hover text-secondary outline-none hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)]",
            )}
          >
            {expanded ? "Less" : `+${hidden}`}
          </button>
        </li>
      )}
    </ul>
  );
}
