"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { loadSharedPresets } from "@/app/app/actions";
import {
  AddedFilterTabs,
  KindFilterTabs,
  filterGroups,
  NothingHere,
  type AddedFilterState,
} from "@/components/shared-groups/AddedFilter";
import {
  SharedGroupList,
  SharedViewToggle,
  useSharedView,
} from "@/components/shared-groups/SharedGroupList";
import type { GroupAnswer } from "@/server/sharing/searchGroups";

/**
 * On an empty dashboard and the Add page's Group tab: the groups other people
 * share most, so there is somewhere to start.
 */
export function SharedPresets({
  renderEmpty,
  filter,
}: {
  /** Adds a Not added | All | Added filter above the groups. */
  filter?: AddedFilterState;
  /** Drawn when there are none, or the person turned them off; without it,
   * nothing is drawn for "none" and a short note for "off". */
  renderEmpty?: (kind: "none" | "off") => ReactNode;
}) {
  // `undefined` while loading; `null` when it could not be loaded.
  const [reply, setReply] = useState<GroupAnswer | null | undefined>();
  const [view, setView] = useSharedView();

  useEffect(() => {
    let live = true;
    loadSharedPresets()
      .then((answer) => live && setReply(answer))
      .catch(() => live && setReply(null));
    return () => {
      live = false;
    };
  }, []);

  // No placeholders while asking: there may be nothing to hold a place for.
  if (!reply) return null;
  if (reply.status === "off") {
    if (renderEmpty) return renderEmpty("off");
    return (
      <p className="text-center text-[0.84375rem] text-secondary">
        Shared groups are turned off. Turn them on in Settings to see groups
        other people share.
      </p>
    );
  }
  if (reply.groups.length === 0) {
    return renderEmpty ? renderEmpty("none") : null;
  }

  const shown = filter
    ? filterGroups(reply.groups, filter.value, filter.kind)
    : reply.groups;

  return (
    <section aria-labelledby="start-shared" className="w-full text-left">
      <div className={cn("flex items-end gap-3", !filter && "mb-3.5")}>
        <div className="min-w-0 flex-1">
          <h2
            id="start-shared"
            className="text-[19px] leading-tight font-bold tracking-[-0.01em]"
          >
            Start with a shared group
          </h2>
          <p className="mt-[3px] text-[14px] leading-[1.5] text-secondary">
            <span className="max-[720px]:hidden">
              Groups other people share, the most added first. Open one to add
              its titles.
            </span>
            <span className="min-[720px]:hidden">
              Most added first. Open one to add its titles.
            </span>
          </p>
        </div>
        <SharedViewToggle value={view} onChange={setView} />
      </div>
      {filter && (
        <div className="mt-4 mb-[18px]">
          <div className="flex flex-wrap items-center gap-2.5">
            <AddedFilterTabs groups={reply.groups} filter={filter} />
            <KindFilterTabs groups={reply.groups} filter={filter} />
          </div>
        </div>
      )}
      {shown.length > 0 ? (
        <SharedGroupList groups={shown} view={view} />
      ) : (
        filter && <NothingHere filter={filter} onShowAll={filter.reset} />
      )}
    </section>
  );
}
