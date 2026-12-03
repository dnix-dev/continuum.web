"use client";

import { useWide } from "@/components/group/useWide";
import { ViewToggle } from "@/components/ui/view-toggle";
import { useEntriesView } from "./useEntriesView";

/** List or grid for the episodes and chapters of a title. */
export function EntriesViewToggle({
  total,
  className,
}: {
  total: number;
  className?: string;
}) {
  const [view, setView] = useEntriesView(total);
  const wide = useWide();
  return (
    <ViewToggle
      value={view}
      onValueChange={setView}
      size={wide ? "md" : "sm"}
      // Several can be on one page, and the library's own keys are for it.
      shortcuts={false}
      className={className}
    />
  );
}
