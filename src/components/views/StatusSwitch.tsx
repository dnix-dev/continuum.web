"use client";

import {
  BookmarkIcon,
  ClockIcon,
  DoneIcon,
  GridIcon,
} from "@/components/ui/icons";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import type { StatusFilter } from "@/lib/libraryFilter";

// The same marks the app uses for progress everywhere.
const STATUSES = [
  { value: "all", label: "All", icon: <GridIcon /> },
  { value: "ongoing", label: "Ongoing", icon: <BookmarkIcon /> },
  { value: "done", label: "Done", icon: <DoneIcon /> },
  { value: "new", label: "Not started", icon: <ClockIcon /> },
] as const;

/** All, Ongoing, Done or Not started, as tabs that fit their words, each with its count. */
export function StatusSwitch({
  value,
  onChange,
  counts,
}: {
  value: StatusFilter;
  onChange: (value: StatusFilter) => void;
  /** How many titles are at each stage. */
  counts?: Record<StatusFilter, number>;
}) {
  return (
    <SegmentedTabs
      fullWidth={false}
      aria-label="Show titles by progress"
      items={STATUSES.map((status) => ({
        ...status,
        count: counts?.[status.value],
      }))}
      value={value}
      onValueChange={onChange}
    />
  );
}
