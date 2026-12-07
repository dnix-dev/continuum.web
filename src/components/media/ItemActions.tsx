"use client";

import { useRef, useState, type ReactNode } from "react";
import { ActionMenu, type MenuAction } from "@/components/ui/ActionMenu";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { SelectToggle } from "@/components/ui/SelectToggle";
import { TrashIcon } from "@/components/ui/icons";
import { groupsOf, inGroup, listNames } from "@/lib/membership";
import type { MediaItem } from "@/types/media";
import { GroupPicker } from "./GroupPicker";
import { MediaHeader } from "./MediaHeader";
import { PosterDialog } from "./PosterDialog";
import { TagMenu } from "./TagMenu";

type Panel = "group" | "ungroup" | "poster" | "delete";

/** The title header, with its actions in a ⋮ menu. */
export function ItemActions({
  item,
  checkButton,
  canSelect,
  selecting,
  onToggleSelecting,
}: {
  item: MediaItem;
  /** The icon button that checks the source for new episodes, if it can. */
  checkButton?: ReactNode;
  /** Whether its entries can be picked to delete: more than one, and not a movie. */
  canSelect: boolean;
  selecting: boolean;
  onToggleSelecting: () => void;
}) {
  const { library, groups, removeItems, removeFromGroup } = useLibrary();
  const { view, showView } = useView();
  // The group this title was opened from, if it came from one.
  const from = view.name === "media" ? view.from : undefined;
  const [open, setOpen] = useState<Panel | null>(null);
  // The group a "Leave" was asked for.
  const [leaving, setLeaving] = useState<string | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  // A panel takes focus itself, so the menu must not pull it back.
  const opening = useRef(false);

  const show = (panel: Panel) => {
    opening.current = true;
    setOpen(panel);
  };
  // Hand focus back to the menu button.
  const close = () => {
    menuButton.current?.focus();
    setOpen(null);
  };

  const remove = () => {
    removeItems([item.id]);
    // Stay in the group if it still has titles.
    const rest = library.filter((other) => other.id !== item.id);
    if (from && rest.some((other) => inGroup(other, from))) {
      showView({ name: "group", id: from });
    } else {
      showView(rest[0] ? { name: "media", id: rest[0].id } : { name: "home" });
    }
  };

  // Adding to and leaving a group are beside the type in the header.
  const deleteFromLibrary: MenuAction = {
    label: "Delete from library",
    danger: true,
    onSelect: () => show("delete"),
  };
  // A collection's films are tagged one by one, so its menu has no tag item.
  // Renaming is on the title itself, not in this menu.
  const actions: MenuAction[] = [deleteFromLibrary];

  return (
    <div className="flex flex-col gap-3">
      <MediaHeader
        item={item}
        checkButton={checkButton}
        selectButton={
          canSelect ? (
            <SelectToggle
              on={selecting}
              onToggle={onToggleSelecting}
              text="Select to delete"
              compact
              label={
                selecting
                  ? "Stop selecting"
                  : `Select ${item.type === "collection" ? "films" : "entries"} to delete`
              }
            />
          ) : undefined
        }
        onAddPoster={() => setOpen("poster")}
        onAddToGroup={() => show("group")}
        onRemoveFromGroup={(groupId) => {
          setLeaving(groupId);
          show("ungroup");
        }}
        from={from}
        phoneAction={
          <button
            type="button"
            onClick={() => show("delete")}
            className="inline-flex h-10 w-full items-center gap-3.5 rounded-[12px] bg-hover px-3.5 text-sm font-semibold whitespace-nowrap text-danger outline-none hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-4"
          >
            <TrashIcon />
            Delete from library
          </button>
        }
        tagControl={item.type === "movie" ? <TagMenu item={item} /> : undefined}
        menu={
          <ActionMenu
            label={`Options for ${item.title}`}
            className="size-9 rounded-[12px] bg-hover hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:size-10 [&_svg]:size-[18px]"
            actions={actions}
            triggerRef={menuButton}
            keepFocus={() => {
              const keep = opening.current;
              opening.current = false;
              return keep;
            }}
          />
        }
      />
      {open === "poster" && <PosterDialog item={item} onClose={close} />}
      {open === "group" && (
        <GroupPicker
          item={item}
          onClose={() => setOpen(null)}
          returnFocus={menuButton}
        />
      )}
      {open === "ungroup" && leaving && groups[leaving] && (
        <ConfirmDialog
          title="Remove from group?"
          message={`“${item.title}” will leave “${groups[leaving]}”. Its progress and notes stay, and it stays in its other groups.`}
          confirmLabel="Remove"
          onConfirm={() => {
            removeFromGroup(leaving, item.id);
            setOpen(null);
          }}
          onCancel={() => setOpen(null)}
          returnFocus={menuButton}
        />
      )}
      {open === "delete" && (
        <ConfirmDialog
          title="Delete from library?"
          message={`“${item.title}” will be removed. Your progress and notes for it will be lost${
            groupsOf(item).some((id) => groups[id])
              ? `, and it leaves ${listNames(groupsOf(item).flatMap((id) => (groups[id] ? [groups[id]] : [])))}`
              : ""
          }.`}
          confirmLabel="Delete"
          onConfirm={remove}
          onCancel={() => setOpen(null)}
          returnFocus={menuButton}
        />
      )}
    </div>
  );
}
