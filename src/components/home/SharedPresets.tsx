"use client";

import { KindFilterSelect } from "@/components/shared-groups/KindFilterSelect";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { loadSharedPresets } from "@/app/app/actions";
import {
  AddedFilterTabs,
  filterGroups,
  ofKind,
  NothingHere,
  type AddedFilterState,
} from "@/components/shared-groups/AddedFilter";
import {
  GroupSortSelect,
  useGroupSort,
  type GroupSortState,
} from "@/components/shared-groups/GroupSortSelect";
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
  sort: given,
}: {
  /** The order, when the page around it keeps it; otherwise its own. */
  sort?: GroupSortState;
  /** Adds a Not added | All | Added filter above the groups. */
  filter?: AddedFilterState;
  /** Drawn when there are none, or the person turned them off; without it,
   * nothing is drawn for "none" and a short note for "off". */
  renderEmpty?: (kind: "none" | "off") => ReactNode;
}) {
  // `undefined` while loading; `null` when it could not be loaded.
  const [reply, setReply] = useState<GroupAnswer | null | undefined>();
  const [view, setView] = useSharedView();
  const own = useGroupSort();
  const sort = given ?? own;

  useEffect(() => {
    let live = true;
    loadSharedPresets(sort.value)
      .then((answer) => live && setReply(answer))
      .catch(() => live && setReply(null));
    return () => {
      live = false;
    };
  }, [sort.value]);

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

  const ofType = filter ? ofKind(reply.groups, filter.kind) : reply.groups;
  const shown = filter ? filterGroups(ofType, filter.value) : ofType;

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
              Groups other people share. Open one to add its titles.
            </span>
            <span className="min-[720px]:hidden">
              Open one to add its titles.
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          {filter && (
            <KindFilterSelect
              filter={filter}
              className="w-auto!"
              valueClassName="sr-only"
            />
          )}
          {/* On the Add page (with a filter) the dropdowns show only their names. */}
          <GroupSortSelect
            sort={sort}
            className={filter ? "w-auto!" : undefined}
            valueClassName={filter ? "sr-only" : undefined}
          />
          <SharedViewToggle value={view} onChange={setView} />
        </div>
      </div>
      {filter && (
        <div className="mt-9 mb-[18px]">
          <AddedFilterTabs groups={ofType} filter={filter} />
        </div>
      )}
      {shown.length > 0 ? (
        <SharedGroupList groups={shown} view={view} />
      ) : (
        filter && (
          <NothingHere
            filter={filter}
            onShowAll={() => filter.onChange("all")}
            noneOfKind={ofType.length === 0}
          />
        )
      )}
    </section>
  );
}
