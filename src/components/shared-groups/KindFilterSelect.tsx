"use client";

import { Select } from "@/components/ui/Select";
import { FilterIcon } from "@/components/ui/icons";
import { SMALL_SELECT } from "@/components/views/smallControls";
import { cn } from "@/lib/cn";
import { KIND_WORDS } from "@/lib/groupKind";
import type { AddedFilterState, KindFilter } from "./AddedFilter";

const OPTIONS: { value: KindFilter; label: string }[] = [
  { value: "all", label: "All types" },
  { value: "series", label: KIND_WORDS.series },
  { value: "recommendations", label: KIND_WORDS.recommendations },
];

/** "Type: All types", Series or Recommendations, for the shared group lists. */
export function KindFilterSelect({
  filter,
  className,
  valueClassName,
}: {
  filter: AddedFilterState;
  className?: string;
  /** Classes for the chosen value's box. */
  valueClassName?: string;
}) {
  return (
    <div
      className={cn(
        "w-56 shrink-0 max-lg:w-auto",
        SMALL_SELECT,
        // As tall as the list / grid switch beside it.
        "max-lg:[&_[role=combobox]]:!h-8",
        className,
      )}
    >
      <Select
        prefix="Type"
        size="lg"
        valueClassName={valueClassName}
        leadingIcon={<FilterIcon />}
        aria-label="Show groups of type"
        value={filter.kind}
        onValueChange={(next) => filter.onKind(next as KindFilter)}
        options={OPTIONS}
      />
    </div>
  );
}
