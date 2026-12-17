"use client";

import { useId, useState, type ReactNode } from "react";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import { sourceKind } from "@/lib/sources";
import type { MediaItem } from "@/types/media";
import { WhereCard } from "./WhereCard";

type Tab = "notes" | "where";

/**
 * Notes, and for what is watched or read, a second tab for where it is. The
 * notes stay private; the other tab is the one a shared group can pass on.
 */
export function NotesTabs({
  item,
  children,
}: {
  item: MediaItem;
  /** The Notes tab: the note card, or the strip that adds one. */
  children: ReactNode;
}) {
  const kind = sourceKind(item.type);
  const [tab, setTab] = useState<Tab>("notes");
  const panel = useId();
  // Nothing to watch or read, nothing to choose between.
  if (!kind) return children;

  return (
    <div className="flex flex-col gap-3">
      <SegmentedTabs<Tab>
        aria-label="Notes and where you watch or read"
        size="sm"
        fullWidth={false}
        panelId={panel}
        value={tab}
        onValueChange={setTab}
        items={[
          { value: "notes", label: "Notes" },
          {
            value: "where",
            label: kind === "watch" ? "Where you watch" : "Where you read",
          },
        ]}
      />
      <div id={panel} role="tabpanel" className="flex flex-col gap-3">
        {tab === "notes" ? children : <WhereCard item={item} kind={kind} />}
      </div>
    </div>
  );
}
