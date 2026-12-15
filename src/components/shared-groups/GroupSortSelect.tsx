"use client";

import { useEffect, useState } from "react";
import { Select } from "@/components/ui/Select";
import { SortIcon } from "@/components/ui/icons";
import { SMALL_SELECT } from "@/components/views/smallControls";
import {
  GROUP_SORTS,
  GROUP_SORT_LABELS,
  isGroupSort,
  type GroupSort,
} from "@/lib/groupSort";
import { cn } from "@/lib/cn";
import { noteChoice, takeReturned } from "@/lib/sharedReturn";

export type GroupSortState = {
  value: GroupSort;
  onChange: (value: GroupSort) => void;
};

/**
 * Most imported to begin with, as the lists always were. Opening a shared group
 * and coming back lands on the same order; any other way in starts fresh.
 */
export function useGroupSort(): GroupSortState {
  const [value, onChange] = useState<GroupSort>("imports");
  useEffect(() => {
    const saved = takeReturned("group-sort");
    // Read after the first paint, so the server and browser agree.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isGroupSort(saved)) onChange(saved);
  }, []);
  useEffect(() => noteChoice("group-sort", value), [value]);
  return { value, onChange };
}

const OPTIONS = GROUP_SORTS.map((value) => ({
  value,
  label: GROUP_SORT_LABELS[value],
}));

/** "Sort: Most imported" and the other ways to order shared groups. */
export function GroupSortSelect({
  sort,
  className,
  valueClassName,
}: {
  sort: GroupSortState;
  className?: string;
  /** Classes for the chosen value's box. */
  valueClassName?: string;
}) {
  return (
    <div
      className={cn(
        "w-60 shrink-0 max-lg:w-auto",
        SMALL_SELECT,
        // As tall as the list / grid switch beside it.
        "max-lg:[&_[role=combobox]]:!h-8",
        className,
      )}
    >
      <Select
        prefix="Sort"
        size="lg"
        valueClassName={valueClassName}
        leadingIcon={<SortIcon />}
        aria-label="Sort shared groups by"
        value={sort.value}
        onValueChange={(next) => sort.onChange(next as GroupSort)}
        options={OPTIONS}
      />
    </div>
  );
}
