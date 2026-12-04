"use client";

import { useRef, useState } from "react";
import { ActionMenu } from "@/components/ui/ActionMenu";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EditableTitle } from "@/components/ui/EditableTitle";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { typeLabel } from "@/lib/mediaTypes";
import { statusOf } from "@/lib/status";
import { CoverStack } from "@/components/library/cover-stack";
import { CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { MediaItem } from "@/types/media";

type Panel = "dissolve" | "delete";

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
      <header className="flex items-center gap-[18px]">
        <CoverStack
          items={members}
          className="h-[60px] w-11 rounded-[12px] sm:h-[76px] sm:w-14 [&:not(:first-child)]:-ml-[18px] sm:[&:not(:first-child)]:-ml-[22px]"
        />
        <div className="min-w-0 flex-1">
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
        <button
          type="button"
          aria-pressed={selecting}
          onClick={onToggleSelecting}
          title="Select titles to remove"
          className={cn(
            "inline-flex h-10 shrink-0 items-center gap-2 rounded-[12px] px-3.5 text-sm font-semibold transition-colors duration-(--dur-fast) ease-(--ease) focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none [&_svg]:size-4",
            selecting
              ? "bg-accent-soft text-accent-hover"
              : "bg-hover text-primary hover:bg-selected",
          )}
        >
          <CheckIcon />
          {selecting ? "Done" : "Select"}
        </button>
        <ActionMenu
          label={`Options for ${name} group`}
          className="size-10 rounded-[12px] bg-hover hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-[18px]"
          triggerRef={menuButton}
          keepFocus={() => {
            const keep = opening.current;
            opening.current = false;
            return keep;
          }}
          actions={[
            {
              label: "Delete group only",
              onSelect: () => show("dissolve"),
            },
            {
              label: "Delete group and titles",
              danger: true,
              onSelect: () => show("delete"),
            },
          ]}
        />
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
