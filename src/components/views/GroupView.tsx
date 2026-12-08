"use client";

import { groupsOf, listNames } from "@/lib/membership";
import { useRef, useState } from "react";
import { AddToGroup } from "@/components/group/AddToGroup";
import { GroupHeader } from "@/components/group/GroupHeader";
import { GroupTitleTile } from "@/components/group/GroupTitleTile";
import { GroupTitleCard } from "@/components/group/GroupTitleCard";
import { GroupTitleRow } from "@/components/group/GroupTitleRow";
import { useGridWide } from "@/components/group/useGridWide";
import { LayoutToggle } from "@/components/views/LayoutToggle";
import { useMenuOpen } from "@/context/MenuOpenContext";
import { useQuickMark } from "@/components/group/useQuickMark";
import { useLayoutChoice } from "@/components/views/useLibraryLayout";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { NoticeToast } from "@/components/ui/toast/NoticeToast";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { useRangePick } from "@/hooks/useRangePick";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { ACTIONS, typeInfo } from "@/lib/mediaTypes";
import { groupMembers } from "@/lib/group";
import type { Entry } from "@/types/media";

/**
 * The two-column cards need this much room; narrower, their progress text runs
 * into the card's edge, so the poster tiles show instead.
 */
const WIDE_CARDS_MIN = 900;

/** The number of picked titles, in a white circle like the other counts. */
function CountBadge({ count }: { count: number }) {
  return (
    <span className="ml-2 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-surface px-2 text-xs font-bold text-primary">
      {count}
    </span>
  );
}

export function GroupView({ id }: { id: string }) {
  const { library, groups, removeFromGroup, removeItems } = useLibrary();
  const { showView } = useView();
  const { show } = useToast();
  const quick = useQuickMark();
  // Selecting titles to take out of the group, from the header's menu.
  const [selecting, setSelecting] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [layout] = useLayoutChoice("group");
  // One chevron choice for every tile: open one, and they all open.
  const [expanded, setExpanded] = useState(false);
  // The grid follows the room it has, so the sidebar opening or closing counts:
  // wide enough for the two-column cards, otherwise poster tiles.
  const listRef = useRef<HTMLUListElement>(null);
  // With the menu open over the page, the grid shows the library's tiles.
  const menuOpen = useMenuOpen();
  const wide = useGridWide(listRef, WIDE_CARDS_MIN) && !menuOpen;
  const rangePick = useRangePick(selecting);
  const members = groupMembers(library, id);
  if (!members.length) return null;
  const name = groups[id];

  // Titles you watch first, then those you read, as in one list.
  const ordered = Object.keys(ACTIONS).flatMap((action) =>
    members.filter((item) => typeInfo(item.type).action === action),
  );

  const toggle = (itemId: string) => {
    const order = ordered.map((item) => item.id);
    setPicked(new Set(rangePick(order, [...picked], itemId)));
  };

  const stopSelecting = () => {
    setSelecting(false);
    setPicked(new Set());
  };

  const remove = () => {
    const ids = [...picked];
    ids.forEach((itemId) => removeFromGroup(id, itemId));
    setConfirming(false);
    show({
      variant: "success",
      title: "Removed from group",
      description: `${ids.length} ${ids.length === 1 ? "title" : "titles"} from ${name}`,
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
      description: `${ids.length} ${ids.length === 1 ? "title" : "titles"}`,
    });
    if (ids.length === members.length) {
      showView({ name: "home" });
    } else {
      stopSelecting();
    }
  };

  const count = picked.size;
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
    <div className="flex w-full flex-col gap-3 min-[720px]:gap-4">
      <GroupHeader
        id={id}
        name={name}
        members={members}
        selecting={selecting}
        onToggleSelecting={() =>
          selecting ? stopSelecting() : setSelecting(true)
        }
      />
      {selecting && (
        <div
          role="region"
          aria-label="Selected titles"
          className="flex flex-wrap items-center justify-between gap-3 py-1"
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
              className="min-h-10 px-3.5 text-sm"
              disabled={!count}
              onClick={() => setConfirming(true)}
            >
              Remove from group
              {count > 0 && <CountBadge count={count} />}
            </Button>
            <Button
              variant="danger"
              className="min-h-10 px-3.5 text-sm"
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
        <div className="flex justify-end">
          <LayoutToggle name="group" />
        </div>
        <ul
          ref={listRef}
          aria-label={`Titles in ${name}`}
          className={
            layout !== "grid"
              ? "flex flex-col gap-2.5"
              : wide
                ? "grid items-stretch gap-5 min-[720px]:grid-cols-2"
                : "grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] items-start gap-x-[18px] gap-y-[26px]"
          }
        >
          {ordered.map((item) => {
            const selection = selecting
              ? {
                  checked: picked.has(item.id),
                  onToggle: () => toggle(item.id),
                }
              : undefined;
            const onOpen = () =>
              showView({ name: "media", id: item.id, from: id });
            const onMarkNext = (entry: Entry) => quick.mark(item, entry);
            return (
              <li key={item.id} className="min-w-0">
                {layout !== "grid" ? (
                  <GroupTitleRow
                    item={item}
                    onOpen={onOpen}
                    onMarkNext={onMarkNext}
                    selection={selection}
                  />
                ) : wide ? (
                  <GroupTitleCard
                    item={item}
                    onOpen={onOpen}
                    onMarkNext={onMarkNext}
                    selection={selection}
                  />
                ) : (
                  <GroupTitleTile
                    item={item}
                    from={id}
                    onOpen={onOpen}
                    onMarkNext={onMarkNext}
                    selection={selection}
                    expanded={expanded}
                    onExpandedChange={setExpanded}
                  />
                )}
              </li>
            );
          })}
          {!selecting && <AddToGroup groupId={id} name={name} />}
        </ul>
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
          message={`Their progress and notes will be lost. This can't be undone.${everyone ? ` Every title in ${name} is picked, so the group is deleted too.` : ""}${elsewhere.length ? ` They also leave ${listNames(elsewhere)}.` : ""}`}
          confirmLabel="Delete"
          onConfirm={deleteTitles}
          onCancel={() => setDeleting(false)}
        />
      )}
      <NoticeToast notice={quick.toast} onDismiss={quick.dismiss} />
    </div>
  );
}
