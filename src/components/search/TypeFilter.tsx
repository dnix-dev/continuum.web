import { BUILT_IN, typeLabel } from "@/lib/mediaTypes";
import {
  allTicked,
  isTicked,
  toggleAll,
  toggleType,
  type TypeFilter,
} from "@/lib/typeFilter";
import type { MediaType, SearchResult } from "@/types/media";

function Choice({
  label,
  count,
  checked,
  onChange,
}: {
  label: string;
  count: number;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    // The tap area is taller than the chip that shows.
    <label className="group flex min-h-11 shrink-0 cursor-pointer items-center">
      <span className="flex h-8 items-center gap-1.5 rounded-sm bg-surface px-2 text-caption whitespace-nowrap shadow-sm group-has-checked:bg-selected">
        <input
          type="checkbox"
          className="size-3.5 accent-accent"
          checked={checked}
          onChange={onChange}
        />
        <span className="font-medium">{label}</span>
        <span className="text-muted">{count}</span>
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

  return (
    // One line that scrolls sideways on phones; wraps from 640px.
    <fieldset className="-my-1.5 flex min-w-0 [scrollbar-width:none] gap-1.5 overflow-x-auto px-0.5 sm:flex-wrap [&::-webkit-scrollbar]:hidden">
      <legend className="sr-only">Show</legend>
      <Choice
        label="All"
        count={results.length}
        checked={allTicked(filter, found)}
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
    </fieldset>
  );
}
