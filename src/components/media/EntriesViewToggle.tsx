"use client";

import { useWide } from "@/hooks/useWide";
import { ViewToggle } from "@/components/ui/view-toggle";
import { useLayoutChoice } from "@/components/views/useLibraryLayout";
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

/** List or grid for a collection's films, with the page's own saved choice. */
export function FilmsViewToggle({ className }: { className?: string }) {
  const [layout, setLayout] = useLayoutChoice("collection");
  const wide = useWide();
  return (
    <ViewToggle
      value={layout}
      onValueChange={setLayout}
      size={wide ? "md" : "sm"}
      shortcuts={false}
      className={className}
    />
  );
}
