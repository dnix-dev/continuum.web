"use client";

import { useState } from "react";
import { Select } from "@/components/ui/Select";
import { SortIcon } from "@/components/ui/icons";
import { SMALL_SELECT } from "@/components/views/smallControls";
import {
  GROUP_SORTS,
  GROUP_SORT_LABELS,
  type GroupSort,
} from "@/lib/groupSort";
import { cn } from "@/lib/cn";

export type GroupSortState = {
  value: GroupSort;
  onChange: (value: GroupSort) => void;
};

/** Most imported to begin with, as the lists always were. */
export function useGroupSort(): GroupSortState {
  const [value, onChange] = useState<GroupSort>("imports");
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
}: {
  sort: GroupSortState;
  className?: string;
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
        leadingIcon={<SortIcon />}
        aria-label="Sort shared groups by"
        value={sort.value}
        onValueChange={(next) => sort.onChange(next as GroupSort)}
        options={OPTIONS}
      />
    </div>
  );
}
