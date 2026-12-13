"use client";

import { Skeleton } from "@/components/ui/Skeleton";
import { ViewToggle, type View } from "@/components/ui/view-toggle";
import { useLayoutChoice } from "@/components/views/useLibraryLayout";
import { cn } from "@/lib/cn";
import type { SharedGroupHit } from "@/server/sharing/searchGroups";
import { SharedGroupCard, SharedGroupRow } from "./SharedGroupEntry";

const LIST = {
  // Two to a row on a phone, and as many 270px cards as fit from a tablet up.
  grid: "grid grid-cols-2 gap-3 max-[459.98px]:gap-2 min-[720px]:grid-cols-[repeat(auto-fill,minmax(270px,1fr))] min-[720px]:gap-4",
  list: "flex flex-col gap-2",
};

/** The view chosen for the Add page's results, and its List | Grid switch. */
export function useSharedView() {
  return useLayoutChoice("search");
}

export function SharedViewToggle({
  value,
  onChange,
}: {
  value: View;
  onChange: (view: View) => void;
}) {
  return (
    <ViewToggle value={value} onValueChange={onChange} className="shrink-0" />
  );
}

/** Shared groups as cards or rows. */
export function SharedGroupList({
  groups,
  view,
}: {
  groups: SharedGroupHit[];
  view: View;
}) {
  const Entry = view === "grid" ? SharedGroupCard : SharedGroupRow;
  return (
    <ul className={LIST[view]}>
      {groups.map((group) => (
        <li key={group.token} className="min-w-0">
          <Entry group={group} />
        </li>
      ))}
    </ul>
  );
}

/** Three blank entries the size of the real ones, while they load. */
export function SharedGroupSkeletons({ view }: { view: View }) {
  return (
    <div role="status" className={LIST[view]}>
      <span className="sr-only">Loading shared groups…</span>
      {[0, 1, 2].map((n) => (
        <Skeleton
          key={n}
          className={cn(
            "motion-reduce:animate-none",
            view === "grid"
              ? "h-[300px] rounded-lg min-[720px]:h-[285px]"
              : "h-[138px] rounded-[18px] min-[720px]:h-[88px]",
          )}
        />
      ))}
    </div>
  );
}
