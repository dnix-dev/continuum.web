"use client";

import {
  BookmarkIcon,
  ClockIcon,
  DoneIcon,
  GridIcon,
} from "@/components/ui/icons";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import type { StatusFilter } from "@/lib/libraryFilter";
import { STATUS_LABEL } from "@/lib/status";

// The same marks the app uses for progress everywhere.
// The words come from one place, so a tab, a badge and a pill never differ.
const STATUSES = [
  { value: "all", label: "All", icon: <GridIcon /> },
  { value: "ongoing", label: STATUS_LABEL.progress, icon: <BookmarkIcon /> },
  { value: "done", label: STATUS_LABEL.done, icon: <DoneIcon /> },
  { value: "new", label: STATUS_LABEL.new, icon: <ClockIcon /> },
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
      // Below 1024px: full width, 48px tall, in smaller type.
      className="max-w-full max-lg:w-full max-lg:p-0.5 max-lg:[&>button]:flex-1 max-lg:[&>button]:h-11 max-lg:[&>button]:gap-1.5 max-lg:[&>button]:px-2.5 max-lg:[&>button]:text-[13px] max-lg:[&>button>span:last-child]:px-1.5 max-lg:[&>button>span:last-child]:text-[11px] max-lg:[&>button>span:last-child]:leading-4 max-lg:[&>span]:top-0.5 max-lg:[&>span]:bottom-0.5 max-lg:[&_svg]:size-3.5"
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
