"use client";

import { CloseIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/**
 * "Clear filters", with how many are on. A quiet accent text button, so it
 * never competes with the one solid button on the bar. Its room opens and
 * closes with it (150ms), so the toolbar doesn't jump; with nothing filtered
 * it is shut and unreachable.
 */
export function ClearFiltersButton({
  count,
  onClear,
  className,
  inChips = false,
}: {
  count: number;
  onClear: () => void;
  className?: string;
  /** In the row of chips, as tall as a chip, not as a field. */
  inChips?: boolean;
}) {
  const shown = count > 0;
  return (
    <div
      className={cn(
        // Shut it is no height either, so a toolbar that wraps doesn't keep an
        // empty line for it.
        "grid transition-[grid-template-columns,opacity,height] duration-150 ease-out motion-reduce:transition-none",
        shown
          ? cn(
              "grid-cols-[1fr] opacity-100",
              inChips ? "h-8 max-lg:h-7" : "h-10 max-lg:h-7",
            )
          : "h-0 grid-cols-[0fr] opacity-0",
        className,
      )}
      // Shut: nothing in it can be tabbed to or read out.
      inert={!shown}
      aria-hidden={!shown}
    >
      <div className="min-w-0 overflow-hidden">
        <button
          type="button"
          onClick={onClear}
          title="Clear all filters (Shift+X)"
          aria-label={`Clear all filters, ${count} active`}
          aria-keyshortcuts="Shift+X"
          data-clear-button
          className={cn(
            "inline-flex items-center gap-2 max-lg:gap-1.5 max-lg:pr-2 max-lg:pl-1.5 max-lg:text-[12px] rounded-md bg-transparent pr-3 pl-2.5 text-body font-semibold whitespace-nowrap text-accent-hover transition-colors duration-150 outline-none hover:bg-accent-soft focus-visible:shadow-(--shadow-add-focus) active:bg-accent/20 motion-reduce:transition-none",
            inChips ? "h-8 max-lg:h-7" : "h-10 max-lg:h-7",
          )}
        >
          <span
            aria-hidden="true"
            className="[&_svg]:size-4 [&_svg]:stroke-[2.2] max-lg:[&_svg]:size-3"
          >
            <CloseIcon />
          </span>
          <span className={cn(!inChips && "max-sm:sr-only")}>Clear filters</span>
          <span
            aria-hidden="true"
            className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[0.75rem] leading-none font-bold text-on-accent max-lg:h-4 max-lg:min-w-4 max-lg:text-[11px]"
          >
            {count}
          </span>
        </button>
      </div>
    </div>
  );
}
