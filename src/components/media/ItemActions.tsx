"use client";

import { useRef, useState, type ReactNode } from "react";
import { ActionMenu, type MenuAction } from "@/components/ui/ActionMenu";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import type { MediaItem } from "@/types/media";
import { EditDetailsForm } from "./EditDetailsForm";
import { GroupPicker } from "./GroupPicker";
import { MediaHeader } from "./MediaHeader";
import { sourceTarget } from "./SourceLink";
import { PosterDialog } from "./PosterDialog";
import { TagForm } from "./TagForm";

type Panel = "edit" | "tag" | "group" | "poster" | "delete";

/** The title header, with its actions in a ⋮ menu. */
export function ItemActions({
  item,
  onAddNote,
  checkButton,
}: {
  item: MediaItem;
  /** The icon button that checks the source for new episodes, if it can. */
  checkButton?: ReactNode;
  /** Offered in the menu only while there is no note. */
  onAddNote?: () => void;
}) {
  const { library, removeItems, removeFromGroup } = useLibrary();
  const { showView } = useView();
  const [open, setOpen] = useState<Panel | null>(null);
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
    if (rest.some((other) => other.groupId === item.groupId) && item.groupId) {
      showView({ name: "group", id: item.groupId });
    } else {
      showView(rest[0] ? { name: "media", id: rest[0].id } : { name: "home" });
    }
  };

  const actions: MenuAction[] = [
    ...(onAddNote
      ? [
          {
            label: "Add note",
            onSelect: () => {
              // The note box takes focus, like the panels here.
              opening.current = true;
              setOpen(null);
              onAddNote();
            },
          },
        ]
      : []),
    // The small print has the link on a desktop; a phone has it here. Not for
    // MangaUpdates, which has no link in the menu.
    ...(sourceTarget(item.sourceId) &&
    sourceTarget(item.sourceId)?.name !== "MangaUpdates"
      ? [
          {
            label: `Open on ${sourceTarget(item.sourceId)?.name}`,
            onSelect: () => {
              opening.current = true;
              window.open(
                sourceTarget(item.sourceId)?.href,
                "_blank",
                "noopener,noreferrer",
              );
            },
          },
        ]
      : []),
    { label: "Set tag", onSelect: () => show("tag") },
    item.groupId
      ? {
          label: "Remove from group",
          onSelect: () => removeFromGroup(item.id),
        }
      : { label: "Add to group", onSelect: () => show("group") },
    { label: "Rename", onSelect: () => show("edit") },
    {
      label: "Delete from library",
      danger: true,
      onSelect: () => show("delete"),
    },
  ];

  return (
    <div className="flex flex-col gap-3">
      <MediaHeader
        item={item}
        checkButton={checkButton}
        onAddPoster={() => setOpen("poster")}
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
      {open === "edit" && <EditDetailsForm item={item} onClose={close} />}
      {open === "tag" && <TagForm item={item} onClose={close} />}
      {open === "poster" && <PosterDialog item={item} onClose={close} />}
      {open === "group" && !item.groupId && (
        <GroupPicker
          item={item}
          onClose={() => setOpen(null)}
          onCancel={close}
        />
      )}
      {open === "delete" && (
        <ConfirmDialog
          title="Delete from library?"
          message={`“${item.title}” will be removed. Your progress and notes for it will be lost.`}
          confirmLabel="Delete"
          onConfirm={remove}
          onCancel={() => setOpen(null)}
          returnFocus={menuButton}
        />
      )}
    </div>
  );
}
