"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { unlinkCreator } from "@/app/app/actions";
import { ActionMenu } from "@/components/ui/ActionMenu";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EditableTitle } from "@/components/ui/EditableTitle";
import { GroupShare } from "@/components/group/GroupShare";
import { GroupUpdates } from "@/components/group/GroupUpdates";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { inGroup } from "@/lib/membership";
import { typeLabel } from "@/lib/mediaTypes";
import { statusOf } from "@/lib/status";
import { CoverStack } from "@/components/library/cover-stack";
import { Marquee } from "@/components/ui/Marquee";
import { SelectToggle } from "@/components/ui/SelectToggle";
import {
  CheckIcon,
  ChevronDownIcon,
  TrashIcon,
  UnlinkIcon,
} from "@/components/ui/icons";
import type { MediaItem } from "@/types/media";

type Panel = "dissolve" | "delete" | "unlink";

/** Below 1024px the item with an icon is a filled button; desktop keeps its hover. */
const MENU_TILE =
  "max-[1024px]:bg-hover max-[1024px]:data-highlighted:bg-selected min-[1024px]:data-highlighted:bg-hover";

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
  const {
    library,
    renameGroup,
    dissolveGroup,
    removeItems,
    updatable,
    reload,
  } = useLibrary();
  const { showView } = useView();
  const [open, setOpen] = useState<Panel | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  // Above 1024px the select button is in the header; up to 1024px, it is in the menu.
  const wide = useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia("(min-width: 1025px)");
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(min-width: 1025px)").matches,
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

  const unlink = async () => {
    setOpen(null);
    try {
      await unlinkCreator(id);
    } finally {
      // The button and menu item show whether it worked.
      await reload();
    }
  };

  const deleteAll = () => {
    const next = library.find((item) => !inGroup(item, id));
    removeItems(members.map((item) => item.id));
    showView(next ? { name: "media", id: next.id } : { name: "home" });
  };

  const summary = (
    <>
      {members.length} {members.length === 1 ? "title" : "titles"} ·{" "}
      {[...new Set(members.map((item) => typeLabel(item.type)))].join(", ")} ·{" "}
      {members.filter((item) => statusOf(item.entries) === "done").length} of{" "}
      {members.length} done
    </>
  );

  return (
    <div className="flex flex-col gap-3">
      <header className="flex flex-wrap items-center gap-x-[18px] gap-y-3 max-[720px]:items-stretch max-[720px]:gap-x-3.5">
        <CoverStack
          items={members}
          edgeClassName="max-[720px]:pl-0 min-[720px]:pl-1"
          className="h-[52px] w-9 rounded-[12px] min-[720px]:h-[76px] min-[720px]:w-14 [&:not(:first-child)]:-ml-[30px] min-[720px]:[&:not(:first-child)]:-ml-[39px]"
        />
        {/* On a phone the name goes under the covers and buttons, the full width. */}
        <div className="flex min-w-0 flex-1 flex-col max-[720px]:justify-between">
          <p className="text-[11.5px] leading-3 font-bold tracking-[0.05em] text-muted uppercase">
            Group
          </p>
          <EditableTitle
            name={name}
            label={`Rename ${name} group`}
            onSave={rename}
            className="truncate text-base leading-4 font-bold tracking-tight min-[720px]:text-[30px] min-[720px]:leading-tight"
            marquee
            pencilClassName="max-[720px]:-my-1 max-[720px]:size-6 max-[720px]:[&_svg]:size-3.5"
          />
          {/* Below 720px a long summary slides; wider, it is cut short. */}
          <p className="text-[11px] leading-3 text-secondary min-[720px]:hidden">
            <Marquee>{summary}</Marquee>
          </p>
          <p className="hidden truncate text-[14.5px] text-secondary min-[720px]:block">
            {summary}
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2 sm:ml-0">
          <GroupUpdates groupId={id} onUnlink={() => setOpen("unlink")} />
          <GroupShare groupId={id} name={name} />
          {/* Up to 1024px the select choice is the first item in the ⋯ menu. */}
          <span className="max-[1025px]:hidden">
            <SelectToggle
              on={selecting}
              onToggle={onToggleSelecting}
              label="Select titles to remove"
              compact
            />
          </span>
          <ActionMenu
            trigger={<ChevronDownIcon />}
            label={`Options for ${name} group`}
            className="inline-flex size-8 items-center justify-center rounded-[12px] bg-hover hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:size-10 [&_svg]:size-4 min-[720px]:[&_svg]:size-[18px]"
            triggerRef={menuButton}
            keepFocus={() => {
              const keep = opening.current;
              opening.current = false;
              return keep;
            }}
            actions={[
              // Up to 1024px only: above it the button sits in the header.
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
              ...(updatable.has(id)
                ? [
                    {
                      icon: <UnlinkIcon />,
                      className: `${MENU_TILE} text-pick`,
                      label: "Unlink from creator",
                      onSelect: () => show("unlink"),
                    },
                  ]
                : []),
              {
                icon: <TrashIcon />,
                className: MENU_TILE,
                label: "Delete group only",
                onSelect: () => show("dissolve"),
              },
              {
                icon: <TrashIcon />,
                className: `${MENU_TILE} text-pick`,
                label: "Delete group and titles",
                danger: true,
                onSelect: () => show("delete"),
              },
            ]}
          />
        </div>
      </header>
      {open === "unlink" && (
        <ConfirmDialog
          title="Unlink from creator?"
          message="You’ll stop getting new titles from this group’s creator. Your titles and progress stay."
          confirmLabel="Unlink"
          confirmClassName="bg-pick text-on-pick"
          destructive={false}
          onConfirm={unlink}
          onCancel={() => setOpen(null)}
          returnFocus={menuButton}
        />
      )}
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
          confirmClassName="bg-pick text-on-pick"
          onConfirm={deleteAll}
          onCancel={() => setOpen(null)}
          returnFocus={menuButton}
        />
      )}
    </div>
  );
}
