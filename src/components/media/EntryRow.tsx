"use client";

import { useRef, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Checkbox } from "@/components/ui/Checkbox";
import { ActionMenu, type MenuAction } from "@/components/ui/ActionMenu";
import { cn } from "@/lib/cn";
import {
  finishedInfo,
  formatDate,
  progressWords,
  rowTitle,
} from "@/lib/entries";
import type { Entry, MediaType } from "@/types/media";
import { useEntryEditing } from "./EntryEditing";
import { EntryEditor } from "./EntryEditor";
import { useDragSort } from "./useDragSort";

/** An episode, chapter or release: tap to toggle, ⋮ for its menu, hold ⋮ to move. */
export function EntryRow({
  type,
  entry,
  isNext,
  previousId,
  followingId,
  onToggle,
}: {
  type: MediaType;
  entry: Entry;
  isNext: boolean;
  previousId?: string;
  followingId?: string;
  onToggle: () => void;
}) {
  const editing = useEntryEditing();
  // "closed" means the editor was just used, so focus returns to the ⋮ button.
  const [editor, setEditor] = useState<"idle" | "open" | "closed">("idle");
  // The editor takes focus itself, so the menu must not pull it back.
  const renaming = useRef(false);
  const title = rowTitle(type, entry);
  const drag = useDragSort((targetId) => editing?.move(entry.id, targetId));

  const actions: MenuAction[] = editing
    ? [
        {
          label: "Rename",
          onSelect: () => {
            renaming.current = true;
            setEditor("open");
          },
        },
        ...(previousId
          ? [
              {
                label: "Move up",
                onSelect: () => editing.move(entry.id, previousId),
              },
            ]
          : []),
        ...(followingId
          ? [
              {
                label: "Move down",
                onSelect: () => editing.move(entry.id, followingId),
              },
            ]
          : []),
        // One entry always stays.
        ...(editing.all.length > 1
          ? [
              {
                label: "Delete",
                danger: true,
                onSelect: () => editing.remove(entry),
              },
            ]
          : []),
      ]
    : [];

  if (editing && editor === "open") {
    return (
      <EntryEditor
        type={type}
        entry={entry}
        onSave={(next) => editing.rename(entry, next)}
        onClose={() => setEditor("closed")}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex items-center gap-1 rounded-md border transition-colors duration-(--dur-fast) ease-(--ease)",
        // Finished entries are tinted, so they read at a glance.
        entry.watched ? "border-done-border bg-done" : "border-transparent",
      )}
    >
      <label className="flex min-h-14 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-md p-2 transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-hover">
        <Checkbox
          checked={entry.watched}
          next={isNext}
          onChange={onToggle}
          aria-label={`${progressWords(type).Done}: ${title}`}
        />
        <span className="min-w-0 flex-1">
          <span className="block font-medium break-words">{title}</span>
          {entry.releaseDate && (
            <span className="block text-caption text-secondary">
              {formatDate(entry.releaseDate)}
            </span>
          )}
        </span>
        {isNext && <Badge>Next</Badge>}
      </label>
      {editing && (
        <ActionMenu
          label={`Options: ${title}`}
          info={finishedInfo(type, entry)}
          actions={actions}
          autoFocus={editor === "closed"}
          className="touch-none select-none [-webkit-touch-callout:none]"
          keepFocus={() => {
            const keep = renaming.current;
            renaming.current = false;
            return keep;
          }}
          hold={{ ...drag, description: "Hold and drag to move" }}
        />
      )}
    </div>
  );
}
