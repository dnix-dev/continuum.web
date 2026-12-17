"use client";

import { KindFilterSelect } from "@/components/shared-groups/KindFilterSelect";
import { useEffect, useState } from "react";
import { searchSharedGroups } from "@/app/app/actions";
import { MIN_LENGTH } from "@/components/search/useTitleSearch";
import { SharedPresets } from "@/components/home/SharedPresets";
import {
  AddedFilterTabs,
  filterGroups,
  ofKind,
  NothingHere,
  useAddedFilter,
} from "@/components/shared-groups/AddedFilter";
import {
  GroupSortSelect,
  useGroupSort,
} from "@/components/shared-groups/GroupSortSelect";
import {
  SharedGroupList,
  SharedGroupSkeletons,
  SharedViewToggle,
  useSharedView,
} from "@/components/shared-groups/SharedGroupList";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  EyeOffIcon,
  InfoIcon,
  LayersIcon,
  MonitorIcon,
  SettingsIcon,
  SparkleIcon,
  UsersIcon,
} from "@/components/ui/icons";
import { useView } from "@/context/ViewProvider";
import type { GroupAnswer } from "@/server/sharing/searchGroups";

// One size for the buttons in an empty card: 48px on a phone, 40px from 720px.
const ACTION =
  "h-12 min-h-0 w-full rounded-[12px] px-[18px] text-[14.5px] font-semibold focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:h-10 min-[720px]:w-auto [&_svg]:size-[18px]";

// Waits a moment after typing, as the title search does.
const DELAY_MS = 500;

/** Type and Sort show only their names, not their values, at every width. */
const WIDTH = "w-auto!";
const VALUE = "sr-only";

/**
 * The Group tab: shared groups by name. Each one opens its shared page, where
 * the viewer confirms adding it.
 */
export function SharedGroupSearch({
  term,
  entered,
  onClear,
  onAddTitle,
  exact = false,
}: {
  /** Only a group named exactly as typed. */
  exact?: boolean;
  term: string;
  /** The words Enter was last pressed on; searched at once. */
  entered: string;
  onClear: () => void;
  /** Goes back to searching for a title. */
  onAddTitle: () => void;
}) {
  const { showView } = useView();
  const filter = useAddedFilter();
  const sort = useGroupSort();
  const [view, setView] = useSharedView();
  const trimmed = term.trim();
  const asked = trimmed === entered.trim();
  const wanted = Boolean(trimmed) && (asked || trimmed.length >= MIN_LENGTH);
  const [answer, setAnswer] = useState<{
    word: string;
    sort: string;
    exact: boolean;
    reply: GroupAnswer | null;
  }>();

  useEffect(() => {
    if (!wanted) return;
    let current = true;
    const timer = setTimeout(
      async () => {
        const reply = await searchSharedGroups(
          trimmed,
          sort.value,
          exact,
        ).catch(() => null);
        // A slower, older search must not replace a newer one.
        if (current)
          setAnswer({ word: trimmed, sort: sort.value, exact, reply });
      },
      asked ? 0 : DELAY_MS,
    );
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [trimmed, wanted, asked, sort.value, exact]);

  // Nothing typed: the same list as on an empty dashboard.
  if (!trimmed) {
    return (
      <SharedPresets
        filter={filter}
        sort={sort}
        renderEmpty={(kind) =>
          kind === "off" ? (
            <div role="status">
              <EmptyState
                icon={<UsersIcon />}
                badge={<EyeOffIcon />}
                tone="neutral"
                title="Shared groups are turned off"
                description="You're not seeing groups shared by other users. Turn them back on in Settings to get suggestions here."
                action={
                  <Button
                    className={ACTION}
                    onClick={() => showView({ name: "settings" })}
                  >
                    <SettingsIcon />
                    Open Settings
                  </Button>
                }
              />
            </div>
          ) : (
            <div role="status" className="flex flex-col items-center">
              <EmptyState
                className="w-full"
                icon={<LayersIcon />}
                badge={<SparkleIcon />}
                title="No shared groups to suggest yet"
                description="When other people share groups, suggestions will show up here."
                descriptionClassName="min-[720px]:max-w-none min-[720px]:whitespace-nowrap"
                footer={
                  <p className="flex items-start gap-2.5 rounded-[14px] bg-accent-soft px-3.5 py-3 text-left text-[13.5px] leading-[1.5] text-secondary ring-1 ring-accent/25 ring-inset min-[720px]:whitespace-nowrap">
                    <span
                      aria-hidden="true"
                      className="mt-px shrink-0 text-accent [&_svg]:size-[18px]"
                    >
                      <InfoIcon />
                    </span>
                    Have a group link? Open it to preview and import the whole
                    group in one tap.
                  </p>
                }
                action={
                  <div className="flex w-full flex-col gap-2.5 min-[720px]:w-auto min-[720px]:flex-row min-[720px]:flex-wrap min-[720px]:justify-center">
                    <Button className={ACTION} onClick={onAddTitle}>
                      <MonitorIcon />
                      Add a title instead
                    </Button>
                  </div>
                }
              />
            </div>
          )
        }
      />
    );
  }
  if (!wanted) {
    return (
      <p className="text-secondary">
        Type at least {MIN_LENGTH} letters, or press Enter.
      </p>
    );
  }
  if (
    answer?.word !== trimmed ||
    answer.sort !== sort.value ||
    answer.exact !== exact
  ) {
    return <SharedGroupSkeletons view={view} />;
  }
  const { reply } = answer;
  if (!reply) {
    return (
      <p className="text-secondary">
        Couldn&apos;t search right now. Try again.
      </p>
    );
  }
  if (reply.status === "off") {
    return (
      <p className="text-secondary">
        Shared groups are turned off. You can turn them on in Settings.
      </p>
    );
  }
  if (reply.groups.length === 0) {
    // A long query is cut short; the whole of it is in the tooltip.
    const shown =
      trimmed.length > 40 ? `${trimmed.slice(0, 40).trimEnd()}…` : trimmed;
    return (
      <div role="status">
        <EmptyState
          icon={<LayersIcon />}
          title="No shared groups found"
          description={
            <>
              Nothing matches{" "}
              <b title={trimmed} className="font-semibold text-primary">
                “{shown}”
              </b>
              .{" "}
              {exact
                ? "Exact match is on, so only a group with exactly this name shows."
                : "Check the spelling or try another group name."}
            </>
          }
          action={
            <Button
              variant="soft"
              className="h-10 min-h-0 w-full rounded-[12px] px-[18px] text-[14.5px] font-semibold focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:w-auto"
              onClick={onClear}
            >
              Clear search
            </Button>
          }
        />
      </div>
    );
  }
  const ofType = ofKind(reply.groups, filter.kind);
  const shown = filterGroups(ofType, filter.value);
  return (
    <div className="flex flex-col gap-3.5">
      <div className="mt-4 flex items-center justify-between gap-3">
        <AddedFilterTabs groups={ofType} filter={filter} />
        <div className="flex items-center gap-2">
          <KindFilterSelect
            filter={filter}
            className={WIDTH}
            valueClassName={VALUE}
          />
          <GroupSortSelect
            sort={sort}
            className={WIDTH}
            valueClassName={VALUE}
          />
          <SharedViewToggle value={view} onChange={setView} />
        </div>
      </div>
      {shown.length > 0 ? (
        <SharedGroupList groups={shown} view={view} />
      ) : (
        <NothingHere
          filter={filter}
          onShowAll={() => filter.onChange("all")}
          noneOfKind={ofType.length === 0}
        />
      )}
    </div>
  );
}
