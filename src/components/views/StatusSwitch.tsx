"use client";

import { SegmentedControl } from "@/components/ui/SegmentedControl";
import type { StatusFilter } from "@/lib/libraryFilter";

const STATUSES: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "ongoing", label: "Ongoing" },
  { value: "done", label: "Done" },
  { value: "new", label: "Not started" },
];

/** All, Ongoing, Done or Not started, in the style of the Sign in / Sign up switch. */
export function StatusSwitch({
  name,
  value,
  onChange,
}: {
  /** Tells this switch from another on the same page. */
  name: string;
  value: StatusFilter;
  onChange: (value: StatusFilter) => void;
}) {
  return (
    <SegmentedControl
      className="bg-hover [&_label]:font-semibold [&_label:has(:checked)]:text-accent"
      name={name}
      options={STATUSES}
      value={value}
      onChange={onChange}
    />
  );
}
