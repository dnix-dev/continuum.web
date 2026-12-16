"use client";

import { groupsOf } from "@/lib/membership";
import { BoldNames } from "@/components/ui/BoldNames";
import { useEffect, useState } from "react";
import { RankedLock } from "@/components/group/RankedLock";
import { ReorderBanner } from "@/components/group/ReorderBanner";
import { ReorderList } from "@/components/group/ReorderList";
import { AddToGroup } from "@/components/group/AddToGroup";
import { GroupTour } from "@/components/tour/GroupTour";
import { GroupHeader } from "@/components/group/GroupHeader";
import { GroupTitleCard } from "@/components/group/GroupTitleCard";
import { GroupTitleRow } from "@/components/group/GroupTitleRow";
import { LayoutToggle } from "@/components/views/LayoutToggle";
import { useSkipConfirm } from "@/components/media/useSkipConfirm";
import { useQuickMark } from "@/components/group/useQuickMark";
import { useLayoutChoice } from "@/components/views/useLibraryLayout";
import { Button } from "@/components/ui/Button";
import { Locked } from "@/components/ui/Locked";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { NoticeToast } from "@/components/ui/toast/NoticeToast";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { useRangePick } from "@/hooks/useRangePick";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { relations } from "@/lib/collectionCheck";
import { groupMembers, inGroupOrder } from "@/lib/group";
import { isTitleFinished, titleStatus } from "@/lib/status";
import { cn } from "@/lib/cn";
import { STICKY_BAR } from "@/components/ui/stickyBar";
import { CountBadge } from "@/components/ui/CountBadge";
import { GripIcon, SortIcon } from "@/components/ui/icons";
import { Select } from "@/components/ui/Select";
import { sortTitles, type SortOrder } from "@/lib/libraryFilter";
import type { Entry, MediaItem } from "@/types/media";

/** How the group's titles are listed: its own order, or by name or year. */
type GroupSort =
  "order" | Extract<SortOrder, "az" | "za" | "year-new" | "year-old">;

const GROUP_SORTS: { value: GroupSort; label: string }[] = [
  { value: "order", label: "Group order" },
  { value: "az", label: "A to Z" },
  { value: "za", label: "Z to A" },
  { value: "year-new", label: "Year, newest first" },
  { value: "year-old", label: "Year, oldest first" },
];

export function GroupView({ id }: { id: string }) {
  const {
    library,
    groups,
    orders,
    reorderGroup,
    removeFromGroup,
    removeItems,
    follows,
    updatable,
    orderDiffers,
  } = useLibrary();
  const { showView } = useView();
  const { show } = useToast();
  const quick = useQuickMark();
  // Selecting titles to skip, take out or delete, from the header's menu.
  const [selecting, setSelecting] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [layout] = useLayoutChoice("group");
  // Only how this page lists them: the group's own order is not changed.
  const [sort, setSort] = useState<GroupSort>("order");
  // Putting the group's titles in order, from the button above them.
  const [reordering, setReordering] = useState(false);
  // For a moment after a change is kept: "Order saved".
  const [savedAt, setSavedAt] = useState(0);
  useEffect(() => {
    if (!savedAt) return;
    const timer = window.setTimeout(() => setSavedAt(0), 2000);
    return () => window.clearTimeout(timer);
  }, [savedAt]);
  const rangePick = useRangePick(selecting);
  const stopSelecting = () => {
    setSelecting(false);
    setPicked(new Set());
  };
  const skipping = useSkipConfirm((items, skipped) => {
    quick.skipMany(items, skipped);
    stopSelecting();
  });
  const members = groupMembers(library, id);
  if (!members.length) return null;
  const name = groups[id];
  // A copy of a ranked list that still follows its creator keeps their order;
  // unlinking hands it over. A series is not a ranking, so it is free.
  const source = follows[id];
  const rankLocked =
    updatable.has(id) && !!source?.ranked && source.kind !== "series";
  const isReordering = reordering && !rankLocked;

  const own = orders[id];
  const ordered = inGroupOrder(members, own?.order);
  const ties = relations(members);
  const shown = sort === "order" ? ordered : sortTitles(ordered, sort);
  // The first title not yet done is the one up next.
  const upNextId = ordered.find((item) => !isTitleFinished(item))?.id;

  const toggle = (itemId: string) => {
    const order = shown.map((item) => item.id);
    setPicked(new Set(rangePick(order, [...picked], itemId)));
  };

  // On a linked, ranked copy: the creator's list is not touched.
  const copyOnly =
    rankLocked && source ? (
      <span className="mt-0.5 block">
        Your copy only: <BoldNames names={[source.creator]} />
        ’s list is unchanged.
      </span>
    ) : null;

  const remove = () => {
    const ids = [...picked];
    ids.forEach((itemId) => removeFromGroup(id, itemId));
    setConfirming(false);
    show({
      variant: "success",
      title: "Removed from group",
      description: (
        <>
          {ids.length} {ids.length === 1 ? "title" : "titles"} from{" "}
          <BoldNames names={[name]} />
          {copyOnly}
        </>
      ),
    });
    // Every title gone means the group is gone too.
    if (ids.length === members.length) {
      showView({ name: "home" });
    } else {
      stopSelecting();
    }
  };

  // Deleting takes the titles out of the library altogether: progress and notes go.
  const deleteTitles = () => {
    const ids = [...picked];
    removeItems(ids);
    setDeleting(false);
    show({
      variant: "success",
      title: "Deleted from library",
      description: (
        <>
          {ids.length} {ids.length === 1 ? "title" : "titles"}
          {copyOnly}
        </>
      ),
    });
    if (ids.length === members.length) {
      showView({ name: "home" });
    } else {
      stopSelecting();
    }
  };

  const count = picked.size;
  // Of the picked titles: which can be skipped, and which are already.
  const chosen = members.filter((item) => picked.has(item.id));
  const isSkipped = (item: MediaItem) =>
    Boolean(item.skipped) || titleStatus(item) === "skipped";
  const toUnskip = chosen.filter(isSkipped);
  const toSkip = chosen.filter(
    (item) => !isSkipped(item) && titleStatus(item) !== "done",
  );
  const everyone = count === members.length;
  // The other groups the picked titles are in: deleting them leaves those too.
  const elsewhere = [
    ...new Set(
      library
        .filter((item) => picked.has(item.id))
        .flatMap((item) => groupsOf(item))
        .filter((gid) => gid !== id && groups[gid])
        .map((gid) => groups[gid]),
    ),
  ];

  return (
    // Below 1024px there is room under the last title, so it clears the
    // back-to-top button and the browser's bar.
    <div className="flex w-full flex-col gap-3 max-lg:pb-[calc(2.25rem+env(safe-area-inset-bottom))] min-[720px]:gap-4">
      <GroupTour id={id} />
      <Locked locked={selecting || isReordering} faded={isReordering}>
        <GroupHeader
          id={id}
          name={name}
          members={members}
          selecting={selecting}
          onToggleSelecting={() =>
            selecting ? stopSelecting() : setSelecting(true)
          }
        />
      </Locked>
      {selecting && (
        <div
          role="region"
          aria-label="Selected titles"
          className={cn(
            STICKY_BAR,
            "flex flex-wrap items-center justify-between gap-3",
          )}
        >
          <p className="pl-1 text-sm font-semibold text-primary">
            {count} selected
            {everyone && (
              <span className="font-medium text-secondary">
                {" "}
                · deleting them deletes the group too, so keep one title
              </span>
            )}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {!everyone && (
              <Button
                variant="soft"
                className="min-h-10 px-3.5 text-sm"
                onClick={() =>
                  setPicked(new Set(members.map((item) => item.id)))
                }
              >
                Select all
              </Button>
            )}
            <Button
              variant="soft"
              className="min-h-10 px-3.5 text-sm"
              onClick={stopSelecting}
            >
              Cancel
            </Button>
            <Button
              variant="soft"
              className="min-h-10 px-3.5 text-sm"
              disabled={!toSkip.length}
              onClick={() => skipping.request(toSkip, true)}
            >
              Skip
              {toSkip.length > 0 && <CountBadge count={toSkip.length} />}
            </Button>
            {toUnskip.length > 0 && (
              <Button
                variant="soft"
                className="min-h-10 px-3.5 text-sm"
                onClick={() => skipping.request(toUnskip, false)}
              >
                Unskip
                <CountBadge count={toUnskip.length} />
              </Button>
            )}
            <Button
              className="min-h-10 px-3.5 text-sm"
              disabled={!count}
              onClick={() => setConfirming(true)}
            >
              Remove from group
              {count > 0 && <CountBadge count={count} />}
            </Button>
            <Button
              variant="danger"
              className="min-h-10 bg-pick px-3.5 text-sm text-on-pick"
              disabled={!count}
              onClick={() => setDeleting(true)}
            >
              Delete titles
              {count > 0 && <CountBadge count={count} />}
            </Button>
          </div>
        </div>
      )}
      <div className="flex flex-col gap-3">
        {isReordering ? (
          <ReorderBanner
            saved={savedAt > 0}
            onDone={() => {
              setReordering(false);
              setSavedAt(0);
            }}
          />
        ) : (
          <Locked
            locked={selecting}
            className={cn(
              "flex items-center justify-end gap-2",
              // Up toward the header's buttons, which sit mid-height beside the
              // covers. The selection bar keeps its own room.
              !selecting && "-mt-2 min-[720px]:-mt-3",
            )}
          >
            {members.length > 1 && rankLocked && source && (
              <RankedLock
                id={id}
                creator={source.creator}
                differs={orderDiffers.has(id)}
              />
            )}
            {members.length > 1 && !rankLocked && (
              <button
                type="button"
                data-tour="group-reorder"
                onClick={() => setReordering(true)}
                className={cn(
                  "mr-auto inline-flex h-8 items-center gap-2 rounded-[12px] bg-hover px-3.5 text-sm font-semibold text-primary transition-colors duration-(--dur-fast) ease-(--ease) outline-none hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none min-[720px]:h-9 min-[1025px]:h-10 [&_svg]:size-[18px]",
                )}
              >
                <GripIcon />
                Reorder
              </button>
            )}
            {members.length > 1 && (
              <div className="w-auto [&_[role=combobox]]:!h-8 [&_[role=combobox]]:text-sm min-[720px]:[&_[role=combobox]]:!h-9 min-[1025px]:[&_[role=combobox]]:!h-10 max-sm:[&_[role=combobox]>span:first-child>span:last-child]:sr-only">
                <Select
                  prefix="Sort"
                  leadingIcon={<SortIcon />}
                  aria-label="Sort titles"
                  fullWidth={false}
                  value={sort}
                  onValueChange={(next) => setSort(next as GroupSort)}
                  options={GROUP_SORTS}
                />
              </div>
            )}
            {/* The same height as the menu button by the title: 32, 36 and 40px. */}
            <LayoutToggle
              name="group"
              className="p-0.5 min-[1025px]:p-1 [&_button]:size-7 min-[720px]:[&_button]:size-8"
            />
          </Locked>
        )}
        {isReordering ? (
          <ReorderList
            items={ordered}
            onReorder={(ids) => {
              reorderGroup(id, ids);
              setSavedAt(Date.now());
              show({ variant: "success", title: "Order saved" });
            }}
          />
        ) : (
          <ul
            aria-label={`Titles in ${name}`}
            className={
              layout !== "grid"
                ? "flex flex-col gap-3"
                : "grid grid-cols-2 items-stretch gap-x-3 gap-y-8 min-[620px]:grid-cols-3 min-[620px]:gap-x-2.5 min-[720px]:grid-cols-[repeat(auto-fill,minmax(184px,1fr))] min-[720px]:gap-x-3 min-[720px]:gap-y-10 min-[1024px]:gap-x-4"
            }
          >
            {shown.map((item, index) => {
              const selection = selecting
                ? {
                    checked: picked.has(item.id),
                    onToggle: () => toggle(item.id),
                  }
                : undefined;
              const shared = {
                item,
                upNext: item.id === upNextId,
                onOpen: () =>
                  showView({ name: "media", id: item.id, from: id }),
                onMarkNext: (entry: Entry) => quick.mark(item, entry),
                onSkip: (skipped: boolean) => skipping.request([item], skipped),
                selection,
                relation: ties.get(item.id),
                // Ranks belong to the group's own order.
                rank: own?.ranked && sort === "order" ? index + 1 : undefined,
              };
              return (
                <li
                  key={item.id}
                  className={layout === "grid" ? "flex min-w-0" : "min-w-0"}
                >
                  {layout !== "grid" ? (
                    <GroupTitleRow {...shared} />
                  ) : (
                    <GroupTitleCard {...shared} />
                  )}
                </li>
              );
            })}
            {!selecting && <AddToGroup groupId={id} name={name} />}
          </ul>
        )}
      </div>
      {confirming && (
        <ConfirmDialog
          title={`Remove ${count === 1 ? "this title" : `${count} titles`} from ${name}?`}
          message="They keep their progress and notes. A group with no titles left is removed."
          confirmLabel="Remove"
          destructive={false}
          onConfirm={remove}
          onCancel={() => setConfirming(false)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title={`Delete ${count === 1 ? "this title" : `${count} titles`} from your library?`}
          message={
            <>
              Their progress and notes will be lost. This can&apos;t be undone.
              {everyone && (
                <>
                  {" "}
                  Every title in <BoldNames names={[name]} /> is picked, so the
                  group is deleted too.
                </>
              )}
              {elsewhere.length > 0 && (
                <>
                  {" "}
                  They also leave <BoldNames names={elsewhere} />.
                </>
              )}
            </>
          }
          confirmLabel="Delete"
          confirmClassName="bg-pick text-on-pick"
          onConfirm={deleteTitles}
          onCancel={() => setDeleting(false)}
        />
      )}
      {skipping.dialog}
      <NoticeToast notice={quick.toast} onDismiss={quick.dismiss} />
    </div>
  );
}
