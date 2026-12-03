"use client";

import { useRef, useState } from "react";
import { Checkbox } from "@/components/ui/Checkbox";
import { ActionMenu, type MenuAction } from "@/components/ui/ActionMenu";
import { cn } from "@/lib/cn";
import { timeAgo } from "@/lib/relativeTime";
import { duration } from "@/lib/titleInfo";
import {
  finishedInfo,
  formatDate,
  progressWords,
  rowTitle,
  isMovieType,
  canStop,
} from "@/lib/entries";
import type { Entry, MediaType } from "@/types/media";
import { useEntryEditing } from "./EntryEditing";
import { EntryEditor } from "./EntryEditor";
import { EntryInfoDialog } from "./EntryInfoDialog";
import { EntryNoteEditor } from "./EntryNoteEditor";
import { EntryTagEditor } from "./EntryTagEditor";
import { PositionEditor } from "./PositionEditor";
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
  const [editor, setEditor] = useState<
    "idle" | "rename" | "position" | "note" | "tag" | "closed"
  >("idle");
  // The editor takes focus itself, so the menu must not pull it back.
  const renaming = useRef(false);
  const [showInfo, setShowInfo] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const title = rowTitle(type, entry);
  const film = isMovieType(type);
  // A movie's page is one film, so it isn't shown as the place you are up to.
  const showNext = isNext && type !== "movie";
  const stoppable = canStop(type) && !entry.watched;
  const position = stoppable ? entry.position : undefined;
  const open = (panel: "rename" | "position" | "note" | "tag") => {
    renaming.current = true;
    setEditor(panel);
  };
  const close = () => setEditor("closed");
  // Its own line, so the time never breaks apart on a phone.
  const stoppedAt = [duration(position), duration(entry.runtime)]
    .filter(Boolean)
    .join(" of ");
  const details = [
    entry.releaseDate && formatDate(entry.releaseDate),
    entry.tag,
    // Nothing is said when the running time isn't known.
    entry.isSpecial && "Special",
    !entry.isSpecial && entry.isShort === true && "Short film",
    !entry.isSpecial && entry.isShort === false && "Movie",
    // Only for a film added to the collection later, so what is new can be told.
    entry.addedAt && `Added ${timeAgo(Date.parse(entry.addedAt))}`,
  ]
    .filter(Boolean)
    .join(" · ");
  const drag = useDragSort((targetId) => editing?.move(entry.id, targetId));

  // In the order the menu shows them.
  const actions: MenuAction[] = editing
    ? [
        ...(stoppable
          ? [
              {
                label: "Set where I stopped",
                onSelect: () => open("position"),
              },
            ]
          : []),
        // A movie's page is one film, so its notes box is the note to use.
        ...(film && type !== "movie"
          ? [
              {
                label: entry.note ? "Edit note" : "Add note",
                onSelect: () => open("note"),
              },
            ]
          : []),
        // A collection's films carry the tags; a whole title's tag is set on it.
        ...(type === "collection"
          ? [
              {
                label: entry.tag ? "Edit tag" : "Set tag",
                onSelect: () => open("tag"),
              },
            ]
          : []),
        // A movie's page is one film, so it isn't renamed here.
        ...(type !== "movie"
          ? [
              {
                label: "Rename",
                onSelect: () => open("rename"),
              },
            ]
          : []),
        // Both are offered while it isn't known which this is.
        ...(isMovieType(type) && type !== "movie" && entry.isShort !== true
          ? [
              {
                label: "Mark as short film",
                onSelect: () => editing.setShort(entry, true),
              },
            ]
          : []),
        ...(isMovieType(type) && entry.isShort !== false
          ? [
              {
                label: "Mark as movie",
                onSelect: () => editing.setShort(entry, false),
              },
            ]
          : []),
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
        // A movie's details are already in its title box.
        ...(entry.tmdbId && type !== "movie"
          ? [
              {
                label: "More info",
                onSelect: () => {
                  renaming.current = true;
                  setShowInfo(true);
                },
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

  if (editing && editor === "position") {
    return (
      <PositionEditor
        entry={entry}
        title={title}
        onSave={(next) => editing.setPosition(entry, next)}
        onClose={close}
      />
    );
  }

  if (editing && editor === "note") {
    return (
      <EntryNoteEditor
        note={entry.note ?? ""}
        title={title}
        onSave={(next) => editing.setNote(entry, next)}
        onClose={close}
      />
    );
  }

  if (editing && editor === "tag") {
    return (
      <EntryTagEditor
        tag={entry.tag ?? ""}
        title={title}
        onSave={(next) => editing.setTag(entry, next)}
        onClose={close}
      />
    );
  }

  if (editing && editor === "rename") {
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
        "mx-1.5 flex items-center gap-1 rounded-[12px] transition-colors duration-(--dur-fast) ease-(--ease)",
        // Where you are up to is tinted; finished rows are plain.
        showNext && !entry.watched
          ? "bg-accent-soft shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_26%,transparent)]"
          : "",
      )}
    >
      <label
        className={cn(
          "flex min-h-[52px] min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-[12px] px-3 py-1.5 transition-colors duration-(--dur-fast) ease-(--ease)",
          !(showNext && !entry.watched) && "hover:bg-hover",
        )}
      >
        <Checkbox
          checked={entry.watched}
          next={showNext}
          // Round status icons: filled when done, outlined otherwise.
          markClassName={
            entry.watched
              ? undefined
              : "border-0 bg-surface shadow-[inset_0_0_0_1.5px_var(--status-ring)] " +
                (showNext
                  ? "text-accent-hover [--status-ring:color-mix(in_srgb,var(--accent)_26%,transparent)]"
                  : "text-muted [--status-ring:var(--border)]")
          }
          onChange={onToggle}
          aria-label={`${progressWords(type).Done}: ${title}`}
        />
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] leading-snug font-semibold break-words">
            {title}
          </span>
          {details && (
            <span className="block text-[12.5px] text-secondary">
              {details}
            </span>
          )}
          {position && (
            <span className="mt-1 block text-caption font-medium">
              {stoppedAt}
            </span>
          )}
          {position && entry.runtime && (
            // The words above already say this to a screen reader.
            <span
              aria-hidden="true"
              className="mt-1 block h-1 max-w-48 overflow-hidden rounded-full bg-selected"
            >
              <span
                className="block h-full rounded-full bg-accent"
                style={{ width: `${(position / entry.runtime) * 100}%` }}
              />
            </span>
          )}
          {entry.note && (
            <span className="mt-1 line-clamp-2 text-caption break-words whitespace-pre-line text-secondary italic">
              {entry.note}
            </span>
          )}
        </span>
        {showNext && !entry.watched && (
          <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-surface px-2.5 text-xs font-bold text-accent-hover shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_26%,transparent)]">
            Next
          </span>
        )}
      </label>
      {/* A watched movie shows when it was watched, in place of the menu. */}
      {type === "movie" && entry.watched ? (
        <p className="shrink-0 px-2 text-caption whitespace-nowrap text-secondary">
          {finishedInfo(type, entry)}
        </p>
      ) : editing && (
        <ActionMenu
          label={`Options: ${title}`}
          info={finishedInfo(type, entry)}
          actions={actions}
          triggerRef={menuButton}
          autoFocus={editor === "closed"}
          className="touch-none select-none [-webkit-touch-callout:none] min-[720px]:size-8 min-[720px]:rounded-[10px]"
          keepFocus={() => {
            const keep = renaming.current;
            renaming.current = false;
            return keep;
          }}
          hold={{ ...drag, description: "Hold and drag to move" }}
        />
      )}
      {showInfo && editing && entry.tmdbId && (
        <EntryInfoDialog
          itemId={editing.itemId}
          entryId={entry.id}
          tmdbId={entry.tmdbId}
          title={title}
          onClose={() => {
            menuButton.current?.focus();
            setShowInfo(false);
          }}
        />
      )}
    </div>
  );
}
