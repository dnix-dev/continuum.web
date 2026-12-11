"use client";

import { useEffect, useRef, useState } from "react";
import { BoxCheckbox } from "@/components/ui/BoxCheckbox";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { BUILT_IN, typeLabel } from "@/lib/mediaTypes";
import {
  allTicked,
  EVERYTHING,
  isTicked,
  toggleAll,
  toggleType,
  type TypeFilter,
} from "@/lib/typeFilter";
import type { MediaType, SearchResult } from "@/types/media";

/**
 * One filter chip: a box, its name and how many results it has. A chip with
 * none is dimmed and can't be ticked, unless it is ticked already, so it can
 * be cleared.
 */
export function Choice({
  label,
  count,
  checked,
  round = false,
  compact = false,
  noun = "result",
  chipClassName,
  boxClassName,
  onChange,
}: {
  label: string;
  count: number;
  checked: boolean;
  /** "All" is round, to read as the reset rather than a kind. */
  round?: boolean;
  /** 36px instead of 40px beside a mouse; phones keep 44px. */
  compact?: boolean;
  /** What is counted, for the box's spoken name. */
  noun?: string;
  /** Resize the chip and its box, where a page needs them smaller. */
  chipClassName?: string;
  boxClassName?: string;
  onChange: () => void;
}) {
  const none = count === 0 && !checked;
  return (
    // The tap area is taller than the chip that shows.
    <label className="group/box flex min-h-11 shrink-0 cursor-pointer items-center has-disabled:cursor-not-allowed">
      <span
        className={cn(
          "flex h-10 items-center gap-2 rounded-[12px] pr-3 pl-2.5 text-[14px] font-semibold whitespace-nowrap text-secondary transition-colors duration-(--dur-fast) ease-(--ease) motion-reduce:transition-none max-[1024px]:h-8 max-[1024px]:gap-1.5 max-[1024px]:pr-2.5 max-[1024px]:pl-2 max-[1024px]:text-[13.5px]",
          "bg-hover group-hover/box:bg-selected",
          compact && "h-9 gap-1.5 pr-2.5 pl-2 text-[13.5px]",
          "group-has-checked/box:bg-accent-soft group-has-checked/box:text-accent-hover group-has-checked/box:shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--accent)_26%,transparent)]",
          "group-has-focus-visible/box:shadow-[0_0_0_3px_var(--ring)]",
          "group-has-disabled/box:opacity-45",
          chipClassName,
        )}
      >
        <BoxCheckbox
          aria-label={`${label}, ${count} ${count === 1 ? noun : `${noun}s`}`}
          checked={checked}
          disabled={none}
          onChange={onChange}
          boxClassName={cn(round && "rounded-full", boxClassName)}
        />
        <span>{label}</span>
        <span
          aria-hidden="true"
          className="inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-surface px-[7px] text-[12px] font-semibold text-muted tabular-nums group-has-checked/box:text-accent-hover"
        >
          {count}
        </span>
      </span>
    </label>
  );
}

/** The kinds among these results, in the app's usual order. */
export const typesIn = (results: SearchResult[]) =>
  (Object.keys(BUILT_IN) as MediaType[]).filter((type) =>
    results.some((result) => result.type === type),
  );

/**
 * Narrows the results to the kinds ticked, like a "select all" list. Only the
 * kinds found are offered.
 */
export function TypeChoices({
  results,
  filter,
  onChange,
}: {
  results: SearchResult[];
  filter: TypeFilter;
  onChange: (filter: TypeFilter) => void;
}) {
  const count = (type: string) => results.filter((r) => r.type === type).length;
  const found = typesIn(results);
  const line = useRef<HTMLFieldSetElement>(null);
  // Whether there is more of the line off the left or the right edge.
  const [more, setMore] = useState({ left: false, right: false });
  const shown = found.length >= 2;

  useEffect(() => {
    const el = line.current;
    if (!el) return;
    const measure = () =>
      setMore({
        left: el.scrollLeft > 1,
        right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
      });
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      observer.disconnect();
    };
    // The chips change with the results and the ticks.
  }, [shown, results, filter]);

  // One kind leaves nothing to choose between.
  if (!shown) return null;
  const everything = allTicked(filter, found);

  return (
    <div className="group/slide relative min-w-0">
      {/* One line that scrolls sideways when it doesn't fit, with a fade at the edge. */}
      <fieldset
        ref={line}
        // `relative` keeps each box's hidden input inside the scrolling line;
        // without it, those scrolled out of sight widen the whole page.
        className="relative -my-1.5 flex min-w-0 [scrollbar-width:none] items-center gap-1.5 overflow-x-auto px-0.5 py-1.5 [&::-webkit-scrollbar]:hidden"
      >
        <legend className="sr-only">Show</legend>
        <Choice
          label="All"
          count={results.length}
          checked={everything}
          round
          onChange={() => onChange(toggleAll(filter, found))}
        />
        {found.map((type) => (
          <Choice
            key={type}
            label={typeLabel(type)}
            count={count(type)}
            checked={isTicked(filter, type)}
            onChange={() => onChange(toggleType(filter, type, found))}
          />
        ))}
        {!everything && (
          <button
            type="button"
            onClick={() => onChange(EVERYTHING)}
            className="ml-1.5 inline-flex min-h-11 shrink-0 items-center px-1.5 text-[13px] font-semibold text-accent-hover outline-none hover:underline focus-visible:shadow-[0_0_0_3px_var(--ring)]"
          >
            Reset
          </button>
        )}
      </fieldset>
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 right-0 w-9 bg-linear-to-l from-bg to-transparent transition-opacity duration-(--dur-fast)",
          !more.right && "opacity-0",
        )}
      />
      {/* With a mouse, when the chips run past the edge: arrows that slide them,
          shown while the chips are hovered. */}
      {(["left", "right"] as const).map(
        (side) =>
          more[side] && (
            <button
              key={side}
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              onClick={() =>
                line.current?.scrollBy({
                  left:
                    (side === "left" ? -1 : 1) * line.current.clientWidth * 0.6,
                  behavior: "smooth",
                })
              }
              className={cn(
                "absolute top-1/2 hidden size-8 -translate-y-1/2 items-center justify-center rounded-full bg-surface text-secondary opacity-0 shadow-md transition-opacity duration-(--dur-fast) outline-none group-hover/slide:opacity-100 hover:text-primary motion-reduce:transition-none [&_svg]:size-4 [@media(hover:hover)]:flex",
                side === "left" ? "left-0" : "right-0",
              )}
            >
              {side === "left" ? <ChevronLeftIcon /> : <ChevronRightIcon />}
            </button>
          ),
      )}
    </div>
  );
}
