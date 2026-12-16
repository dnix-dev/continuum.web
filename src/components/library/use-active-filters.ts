import { useCallback } from "react";
import { typeLabel } from "@/lib/mediaTypes";
import { NO_FILTER, type LibraryFilter } from "@/lib/libraryFilter";
import { ENTRY_STATUS_LABEL, STATUS_LABEL } from "@/lib/status";
import type { MediaType } from "@/types/media";

export type FilterKey = "status" | "type" | "year" | "group" | "tag";

export interface ActiveFilter {
  key: FilterKey;
  /** "Type" */
  label: string;
  /** "Series" */
  valueLabel: string;
}

// The one set of status words, shared with the tabs, the badges and the pills.
const STATUS_WORDS = {
  ongoing: STATUS_LABEL.progress,
  done: STATUS_LABEL.done,
  new: STATUS_LABEL.new,
  skipped: ENTRY_STATUS_LABEL.skipped,
} as const;

/**
 * The filters that differ from "All", in toolbar order. Sort and the view are
 * not filters, so they never count.
 */
export function activeFilters(
  filter: LibraryFilter,
  groups: Record<string, string> = {},
): ActiveFilter[] {
  const found: ActiveFilter[] = [];
  if (filter.status !== "all")
    found.push({
      key: "status",
      label: "Status",
      valueLabel: STATUS_WORDS[filter.status],
    });
  if (filter.type !== "all")
    found.push({
      key: "type",
      label: "Type",
      valueLabel: typeLabel(filter.type as MediaType),
    });
  if (filter.year !== "all")
    found.push({ key: "year", label: "Year", valueLabel: filter.year });
  if (filter.group !== "all")
    found.push({
      key: "group",
      label: "Group",
      valueLabel:
        filter.group === "any"
          ? "Any group"
          : (groups[filter.group] ?? "Group"),
    });
  if (filter.tag && filter.tag !== "all")
    found.push({ key: "tag", label: "Tag", valueLabel: filter.tag });
  return found;
}

/** The filter with one setting back to "All"; the sort stays. */
export const withoutFilter = (filter: LibraryFilter, key: FilterKey) => ({
  ...filter,
  [key]: NO_FILTER[key],
});

/** Every filter back to "All"; the sort stays. */
export const withoutFilters = (filter: LibraryFilter): LibraryFilter => ({
  ...NO_FILTER,
  sort: filter.sort,
});

/**
 * What is filtered, derived from the one filter state (nothing is stored twice),
 * with ways to drop one filter or all of them in a single update.
 */
export function useActiveFilters(
  filter: LibraryFilter,
  update: (change: (now: LibraryFilter) => LibraryFilter) => void,
  groups: Record<string, string> = {},
) {
  const active = activeFilters(filter, groups);
  const clear = useCallback(
    (key: FilterKey) => update((now) => withoutFilter(now, key)),
    [update],
  );
  const clearAll = useCallback(() => update(withoutFilters), [update]);
  return { active, count: active.length, clear, clearAll };
}
