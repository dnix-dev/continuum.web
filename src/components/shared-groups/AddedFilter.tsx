"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import type { SharedGroupHit } from "@/server/sharing/searchGroups";

export type AddedFilter = "new" | "all" | "added";

/** Which sort of shared group: every one, one thing in several forms, or picks in an order. */
export type KindFilter = "all" | "group" | "list";

export type AddedFilterState = {
  value: AddedFilter;
  onChange: (value: AddedFilter) => void;
  kind: KindFilter;
  onKind: (kind: KindFilter) => void;
  /** Back to every group: both filters cleared. */
  reset: () => void;
};

/** Groups not added yet come first: the ones worth looking at. */
export function useAddedFilter(): AddedFilterState {
  const [value, onChange] = useState<AddedFilter>("new");
  const [kind, onKind] = useState<KindFilter>("all");
  return {
    value,
    onChange,
    kind,
    onKind,
    reset: () => {
      onChange("all");
      onKind("all");
    },
  };
}

export function filterGroups(
  groups: SharedGroupHit[],
  filter: AddedFilter,
  kind: KindFilter = "all",
) {
  return groups.filter(
    (group) =>
      (filter === "all" || group.added === (filter === "added")) &&
      (kind === "all" || group.kind === kind),
  );
}

// 36px tabs in a 14px track; below 1024px the track fills the width and the
// tabs share it, as tall as the search field above (36px).
const TABS =
  "gap-0.5 rounded-[14px] max-lg:w-full max-lg:rounded-md max-lg:p-0.5 [&>button]:h-9 [&>button]:gap-2 [&>button]:rounded-[11px] [&>button]:px-3 [&>button]:text-[14px] [&>button]:font-semibold max-lg:[&>button]:h-8 max-lg:[&>button]:rounded-[10px] max-lg:[&>button]:flex-1 max-lg:[&>button]:gap-1.5 max-lg:[&>button]:px-2 max-lg:[&>button]:text-[13.5px] [&>span]:rounded-[11px] max-lg:[&>span]:top-0.5 max-lg:[&>span]:bottom-0.5 max-lg:[&>span]:rounded-[10px]";

/** Not added | All | Added, each with how many there are. */
export function AddedFilterTabs({
  groups,
  filter,
}: {
  groups: SharedGroupHit[];
  filter: AddedFilterState;
}) {
  const added = groups.filter((group) => group.added).length;
  return (
    <SegmentedTabs
      aria-label="Show groups"
      variant="filter"
      fullWidth={false}
      value={filter.value}
      onValueChange={filter.onChange}
      items={[
        { value: "new", label: "Not added", count: groups.length - added },
        { value: "all", label: "All", count: groups.length },
        { value: "added", label: "Added", count: added },
      ]}
      className={TABS}
    />
  );
}

/**
 * All | Groups | Lists, with how many of each. Only worth showing when both
 * sorts are among the results, so it is left out otherwise.
 */
export function KindFilterTabs({
  groups,
  filter,
}: {
  groups: SharedGroupHit[];
  filter: AddedFilterState;
}) {
  const lists = groups.filter((group) => group.kind === "list").length;
  if (lists === 0 || lists === groups.length) return null;
  return (
    <SegmentedTabs
      aria-label="Kind of group"
      variant="filter"
      fullWidth={false}
      value={filter.kind}
      onValueChange={filter.onKind}
      items={[
        { value: "all", label: "All", count: groups.length },
        { value: "group", label: "Groups", count: groups.length - lists },
        { value: "list", label: "Lists", count: lists },
      ]}
      className={TABS}
    />
  );
}

/** Said when the filter leaves nothing, with a way back to everything. */
export function NothingHere({
  filter,
  onShowAll,
}: {
  filter: AddedFilterState;
  onShowAll: () => void;
}) {
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-3 rounded-lg bg-surface px-4 py-8 text-center"
    >
      <p className="text-secondary">
        {filter.kind !== "all"
          ? `Nothing here is ${filter.kind === "list" ? "a list" : "a group"} with this filter.`
          : filter.value === "new"
            ? "You've added every group listed here."
            : "You haven't added any of these groups yet."}
      </p>
      <Button variant="soft" onClick={onShowAll}>
        Show all
      </Button>
    </div>
  );
}
