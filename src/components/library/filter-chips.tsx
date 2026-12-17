"use client";

import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { cn } from "@/lib/cn";
import { CloseIcon } from "@/components/ui/icons";
import type { ActiveFilter, FilterKey } from "./use-active-filters";

/** One active filter as a chip, with its × to drop it. */
export function FilterChip({
  label,
  value,
  onRemove,
  buttonRef,
}: {
  label: string;
  value: string;
  onRemove: () => void;
  buttonRef?: Ref<HTMLButtonElement>;
}) {
  return (
    <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-accent/25 bg-accent-soft pr-1.5 pl-3 text-[0.84375rem] text-accent-hover max-lg:h-7 max-lg:gap-1 max-lg:pl-2.5 max-lg:text-[12px]">
      <span className="opacity-75">{label}</span>
      <span className="font-semibold">{value}</span>
      <button
        ref={buttonRef}
        type="button"
        aria-label={`Remove filter: ${label} ${value}`}
        onClick={onRemove}
        className="flex size-5 items-center justify-center rounded-full transition-colors duration-150 outline-none hover:bg-accent/15 focus-visible:shadow-(--shadow-add-focus) motion-reduce:transition-none [&_svg]:size-[11px] [&_svg]:stroke-[2.6]"
      >
        <CloseIcon />
      </button>
    </span>
  );
}

/**
 * The filters that are on, as chips you can drop one at a time, after "Showing
 * 8 of 52". Removing one moves focus to the next chip, or to `fallback` (the
 * first control of the toolbar) when none are left, and says what happened to
 * screen readers. Nothing here when nothing is filtered.
 */
export function FilterChips({
  filters,
  visible,
  onRemove,
  focusFallback,
  lead,
  className,
}: {
  filters: ActiveFilter[];
  /** How many titles pass the filters now, for the message after a removal. */
  visible: number;
  onRemove: (key: FilterKey) => void;
  /** Where focus goes when the last chip is removed. */
  focusFallback: () => void;
  /** Before the first chip, such as "Clear filters" when it has no room beside Sort. */
  lead?: ReactNode;
  className?: string;
}) {
  const buttons = useRef(new Map<FilterKey, HTMLButtonElement>());
  const [message, setMessage] = useState("");
  // Which chip's button to focus once the list has re-rendered without one.
  const next = useRef<FilterKey | "none">(undefined);

  useEffect(() => {
    const target = next.current;
    if (!target) return;
    next.current = undefined;
    if (target === "none") focusFallback();
    else buttons.current.get(target)?.focus();
  }, [filters, focusFallback]);

  if (!filters.length && !message) return null;

  const remove = (filter: ActiveFilter, index: number) => {
    const following = filters[index + 1] ?? filters[index - 1];
    next.current = following ? following.key : "none";
    onRemove(filter.key);
    setMessage("");
    // After the list has changed, so it reads the new count.
    queueMicrotask(() => setMessage(`${filter.label} filter removed`));
  };

  return (
    <div
      data-chips
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      {lead}
      <ul className="contents" aria-label="Active filters">
        {filters.map((filter, index) => (
          <li key={filter.key} className="contents">
            <FilterChip
              label={filter.label}
              value={filter.valueLabel}
              onRemove={() => remove(filter, index)}
              buttonRef={(element) => {
                if (element) buttons.current.set(filter.key, element);
                else buttons.current.delete(filter.key);
              }}
            />
          </li>
        ))}
      </ul>
      {/* Said after a chip is removed, with how many titles are showing. */}
      <p className="sr-only" role="status" aria-live="polite">
        {message && `${message}, ${visible} items shown`}
      </p>
    </div>
  );
}
