"use client";

import {
  BookmarkIcon,
  ClockIcon,
  DoneIcon,
  GridIcon,
  SkipIcon,
} from "@/components/ui/icons";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import type { StatusFilter } from "@/lib/libraryFilter";
import { cn } from "@/lib/cn";
import { ENTRY_STATUS_LABEL, STATUS_LABEL } from "@/lib/status";
import { SMALL_TABS } from "./smallControls";

// The same marks the app uses for progress everywhere.
// The words come from one place, so a tab, a badge and a pill never differ.
const STATUSES = [
  { value: "all", label: "All", icon: <GridIcon /> },
  { value: "ongoing", label: STATUS_LABEL.progress, icon: <BookmarkIcon /> },
  { value: "done", label: STATUS_LABEL.done, icon: <DoneIcon /> },
  { value: "new", label: STATUS_LABEL.new, icon: <ClockIcon /> },
  { value: "skipped", label: ENTRY_STATUS_LABEL.skipped, icon: <SkipIcon /> },
] as const;

/** All, Ongoing, Done, Not started or Skipped, as tabs that fit their words, each with its count. */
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
      className={cn("max-w-full", SMALL_TABS)}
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
