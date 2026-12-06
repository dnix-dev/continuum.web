"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { ActionMenu } from "@/components/ui/ActionMenu";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EditableTitle } from "@/components/ui/EditableTitle";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { typeLabel } from "@/lib/mediaTypes";
import { statusOf } from "@/lib/status";
import { CoverStack } from "@/components/library/cover-stack";
import { SelectToggle } from "@/components/ui/SelectToggle";
import { CheckIcon, ChevronDownIcon, TrashIcon } from "@/components/ui/icons";
import type { MediaItem } from "@/types/media";

type Panel = "dissolve" | "delete";

/** Below 1024px the item with an icon is a filled button; desktop keeps its hover. */
const MENU_TILE =
  "max-[1023px]:bg-hover max-[1023px]:data-highlighted:bg-selected min-[1024px]:data-highlighted:bg-hover";

/** The group heading: renamed in place, with select and the two deletes in its ⋮ menu. */
export function GroupHeader({
  id,
  name,
  members,
  selecting,
  onToggleSelecting,
}: {
  id: string;
  name: string;
  members: MediaItem[];
  /** Whether titles are being picked to leave the group. */
  selecting: boolean;
  onToggleSelecting: () => void;
}) {
  const { library, renameGroup, dissolveGroup, removeItems } = useLibrary();
  const { showView } = useView();
  const [open, setOpen] = useState<Panel | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  // From 1024px the select button is in the header; below, it is in the menu.
  const wide = useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia("(min-width: 1024px)");
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(min-width: 1024px)").matches,
    () => true,
  );
  const opening = useRef(false);

  const show = (panel: Panel) => {
    opening.current = true;
    setOpen(panel);
  };

  const rename = (next: string) => {
    renameGroup(id, next);
    return undefined;
  };

  // The group goes; its titles stay in the library, with their progress and notes.
  const deleteGroupOnly = () => {
    dissolveGroup(id);
    showView({ name: "media", id: members[0].id });
  };

  const deleteAll = () => {
    const next = library.find((item) => item.groupId !== id);
    removeItems(members.map((item) => item.id));
    showView(next ? { name: "media", id: next.id } : { name: "home" });
  };

  return (
    <div className="flex flex-col gap-3">
      <header className="flex flex-wrap items-center gap-x-[18px] gap-y-3">
        <CoverStack
          items={members}
          className="h-[60px] w-11 rounded-[12px] sm:h-[76px] sm:w-14 [&:not(:first-child)]:-ml-[18px] sm:[&:not(:first-child)]:-ml-[22px]"
        />
        {/* On a phone the name goes under the covers and buttons, the full width. */}
        <div className="order-last min-w-0 basis-full sm:order-none sm:flex-1 sm:basis-auto">
          <p className="text-[11.5px] font-bold tracking-[0.05em] text-muted uppercase">
            Group
          </p>
          <EditableTitle
            name={name}
            label={`Rename ${name} group`}
            onSave={rename}
            className="truncate text-2xl font-bold tracking-tight min-[720px]:text-[30px] min-[720px]:leading-tight"
          />
          <p className="truncate text-[13px] text-secondary min-[720px]:text-[14.5px]">
            {members.length} {members.length === 1 ? "title" : "titles"} ·{" "}
            {[...new Set(members.map((item) => typeLabel(item.type)))].join(
              ", ",
            )}{" "}
            ·{" "}
            {members.filter((item) => statusOf(item.entries) === "done").length}{" "}
            of {members.length} done
          </p>
        </div>
        <div className="ml-auto flex items-center gap-[18px] sm:ml-0">
          {/* Below 1024px the select choice is the first item in the ⋯ menu. */}
          <span className="max-[1023px]:hidden">
            <SelectToggle
              on={selecting}
              onToggle={onToggleSelecting}
              label="Select titles to remove"
            />
          </span>
          <ActionMenu
            trigger={<ChevronDownIcon />}
            label={`Options for ${name} group`}
            className="inline-flex size-10 items-center justify-center rounded-[12px] bg-hover hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-[18px]"
            triggerRef={menuButton}
            keepFocus={() => {
              const keep = opening.current;
              opening.current = false;
              return keep;
            }}
            actions={[
              // Below 1024px only: from there the button sits in the header.
              ...(wide
                ? []
                : [
                    {
                      icon: <CheckIcon />,
                      className: MENU_TILE,
                      label: selecting
                        ? "Stop selecting"
                        : "Select titles to remove",
                      onSelect: onToggleSelecting,
                    },
                  ]),
              {
                icon: <TrashIcon />,
                className: MENU_TILE,
                label: "Delete group only",
                onSelect: () => show("dissolve"),
              },
              {
                icon: <TrashIcon />,
                className: MENU_TILE,
                label: "Delete group and titles",
                danger: true,
                onSelect: () => show("delete"),
              },
            ]}
          />
        </div>
      </header>
      {open === "dissolve" && (
        <ConfirmDialog
          title="Delete group only?"
          message={`“${name}” will be removed. Its ${members.length} ${members.length === 1 ? "title stays" : "titles stay"} in your library, with progress and notes kept.`}
          confirmLabel="Delete group"
          destructive={false}
          onConfirm={deleteGroupOnly}
          onCancel={() => setOpen(null)}
          returnFocus={menuButton}
        />
      )}
      {open === "delete" && (
        <ConfirmDialog
          title="Delete group?"
          message={`“${name}” and all ${members.length} of its titles will be removed. Their progress and notes will be lost.`}
          confirmLabel="Delete all"
          onConfirm={deleteAll}
          onCancel={() => setOpen(null)}
          returnFocus={menuButton}
        />
      )}
    </div>
  );
}
