import { BoxCheckbox } from "@/components/ui/BoxCheckbox";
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
          "flex h-10 items-center gap-2 rounded-[12px] pr-3 pl-2.5 text-[14px] font-semibold whitespace-nowrap text-secondary transition-colors duration-(--dur-fast) ease-(--ease) motion-reduce:transition-none max-[720px]:h-11",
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
  // One kind leaves nothing to choose between.
  if (found.length < 2) return null;
  const everything = allTicked(filter, found);

  return (
    <div className="relative min-w-0">
      {/* One line that scrolls sideways on phones, with a fade at the edge;
          wraps from 640px. */}
      <fieldset className="-my-1.5 flex min-w-0 [scrollbar-width:none] items-center gap-1.5 overflow-x-auto px-0.5 py-1.5 sm:flex-wrap [&::-webkit-scrollbar]:hidden">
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
        className="pointer-events-none absolute inset-y-0 right-0 w-9 bg-linear-to-l from-bg to-transparent min-[720px]:hidden"
      />
    </div>
  );
}
