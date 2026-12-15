"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { noteChoice, takeReturned } from "@/lib/sharedReturn";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import type { SharedGroupHit } from "@/server/sharing/searchGroups";

export type AddedFilter = "new" | "all" | "added";

export type KindFilter = "all" | "series" | "recommendations";

export type AddedFilterState = {
  value: AddedFilter;
  onChange: (value: AddedFilter) => void;
  /** Which kind of group to show: all, or only series or recommendations. */
  kind: KindFilter;
  onKind: (value: KindFilter) => void;
};

const FILTERS: AddedFilter[] = ["new", "all", "added"];
const KINDS: KindFilter[] = ["all", "series", "recommendations"];

/**
 * Groups not added yet come first: the ones worth looking at. Opening a shared
 * group and coming back lands on the same tab; any other way in starts fresh.
 */
export function useAddedFilter(): AddedFilterState {
  const [value, onChange] = useState<AddedFilter>("new");
  const [kind, onKind] = useState<KindFilter>("all");
  useEffect(() => {
    const saved = takeReturned("added-filter") as AddedFilter | null;
    // Read after the first paint, so the server and browser agree.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved && FILTERS.includes(saved)) onChange(saved);
    const savedKind = takeReturned("kind-filter") as KindFilter | null;
    if (savedKind && KINDS.includes(savedKind)) onKind(savedKind);
  }, []);
  useEffect(() => noteChoice("added-filter", value), [value]);
  useEffect(() => noteChoice("kind-filter", kind), [kind]);
  return { value, onChange, kind, onKind };
}

/** Only the groups of one kind, or all of them. */
export function ofKind(groups: SharedGroupHit[], kind: KindFilter) {
  return kind === "all"
    ? groups
    : groups.filter((group) => group.kind === kind);
}

export function filterGroups(groups: SharedGroupHit[], filter: AddedFilter) {
  if (filter === "all") return groups;
  return groups.filter((group) => group.added === (filter === "added"));
}

// 40px tabs in a 14px track; below 1024px the track fills the width and the
// tabs share it. Both heights are the list/grid switch's beside it (48px,
// then 32px), so the two line up.
const TABS =
  "gap-0.5 rounded-[14px] max-lg:w-full max-lg:rounded-md max-lg:p-0.5 [&>button]:h-10 [&>button]:gap-2 [&>button]:rounded-[11px] [&>button]:px-3 [&>button]:text-[14px] [&>button]:font-semibold max-lg:[&>button]:h-7 max-lg:[&>button]:rounded-[10px] max-lg:[&>button]:flex-1 max-lg:[&>button]:gap-1.5 max-lg:[&>button]:px-2 max-lg:[&>button]:text-[13.5px] max-lg:[&>button>span:last-child]:min-w-[18px] max-lg:[&>button>span:last-child]:px-1.5 max-lg:[&>button>span:last-child]:text-[10.5px] max-lg:[&>button>span:last-child]:leading-4 [&>span]:rounded-[11px] max-lg:[&>span]:top-0.5 max-lg:[&>span]:bottom-0.5 max-lg:[&>span]:rounded-[10px]";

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

/** Said when the filter leaves nothing, with a way back to everything. */
export function NothingHere({
  filter,
  onShowAll,
  noneOfKind = false,
}: {
  filter: AddedFilterState;
  onShowAll: () => void;
  /** Nothing of the chosen kind is listed at all. */
  noneOfKind?: boolean;
}) {
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-3 rounded-lg bg-surface px-4 py-8 text-center"
    >
      <p className="text-secondary">
        {noneOfKind
          ? `No ${filter.kind === "series" ? "series" : "recommendations"} are listed here.`
          : filter.value === "new"
            ? "You've added every group listed here."
            : "You haven't added any of these groups yet."}
      </p>
      <Button
        variant="soft"
        onClick={() => {
          if (noneOfKind) filter.onKind("all");
          else onShowAll();
        }}
      >
        {noneOfKind ? "Show all types" : "Show all"}
      </Button>
    </div>
  );
}
