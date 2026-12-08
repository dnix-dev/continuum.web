"use client";

import { useRef, useState, type ReactNode } from "react";
import { Checkbox } from "@/components/ui/Checkbox";
import { ActionMenu, type MenuAction } from "@/components/ui/ActionMenu";
import { SelectMark } from "@/components/ui/SelectMark";
import { StatusMark } from "@/components/ui/StatusMark";
import { ClockIcon, PencilIcon, TrashIcon } from "@/components/ui/icons";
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
import { entryStatusOf } from "@/lib/status";
import type { Entry, MediaType } from "@/types/media";
import { useEntryEditing } from "./EntryEditing";
import { EntryEditor } from "./EntryEditor";
import { EntryInfoDialog } from "./EntryInfoDialog";
import { EntryNoteEditor } from "./EntryNoteEditor";
import { EntryTagEditor } from "./EntryTagEditor";
import { FilmCard } from "./FilmCard";
import { FilmEditPopover } from "./FilmEditPopover";
import { FilmMenu } from "./FilmMenu";
import { FilmNoteDialog } from "./FilmNoteDialog";
import { FilmTile } from "./FilmTile";
import { MovieEntryCard } from "./MovieEntryCard";
import { PositionEditor } from "./PositionEditor";
import { SourceMark } from "./SourceMark";
import { useDragSort } from "./useDragSort";

/**
 * An episode, chapter or release: tap to toggle, ⋮ for its menu, hold ⋮ to move.
 * A collection's films are cards, in a list or, with `tile`, in a grid.
 */

/** A list row's status while picking: the icon in a hover-coloured disc, like an empty select circle. */
/** The status as an icon alone, for a row while it is being picked. */
export function ListStatus({
  status,
}: {
  status: "done" | "progress" | "new";
}) {
  return (
    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-hover text-secondary">
      <StatusMark
        status={status}
        size="sm"
        className="bg-transparent text-secondary [&>span]:size-6 [&>span>svg]:size-4"
      />
    </span>
  );
}

/** "Dec 3, 2026", for a film's row and menu. */
const shortDate = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleDateString("en-US", { dateStyle: "medium" })
    : undefined;

export function EntryRow({
  type,
  entry,
  isNext,
  previousId,
  followingId,
  onToggle,
  tile = false,
  posterUrl,
}: {
  type: MediaType;
  entry: Entry;
  isNext: boolean;
  previousId?: string;
  followingId?: string;
  onToggle: () => void;
  /** In a grid: the row is one tile. Only a collection's films have tiles. */
  tile?: boolean;
  /** A collection's film poster, when TMDB has one. */
  posterUrl?: string;
}) {
  const editing = useEntryEditing();
  // "closed" means the editor was just used, so focus returns to the ⋮ button.
  const [editor, setEditor] = useState<
    "idle" | "rename" | "position" | "note" | "tag" | "closed"
  >("idle");
  // The editor takes focus itself, so the menu must not pull it back.
  const renaming = useRef(false);
  const [showInfo, setShowInfo] = useState(false);
  const [showNote, setShowNote] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const title = rowTitle(type, entry);
  const film = isMovieType(type);
  const movie = type === "movie";
  // A movie's page is one film, so it isn't shown as the place you are up to.
  const showNext = isNext && type !== "movie";
  const next = showNext && !entry.watched;
  // A collection's films are cards; a movie's page keeps its plain row.
  const card = type === "collection";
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
  const kind = entry.isSpecial
    ? "Special"
    : entry.isShort === true
      ? "Short film"
      : entry.isShort === false
        ? "Movie"
        : "";
  // Only for a film added to the collection later, so what is new can be told.
  const added = entry.addedAt
    ? `Added ${timeAgo(Date.parse(entry.addedAt))}`
    : "";
  const year = entry.releaseDate?.match(/^\d{4}/)?.[0] ?? "";
  const details = [
    entry.releaseDate && formatDate(entry.releaseDate),
    entry.tag,
    kind,
    added,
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
                icon: movie ? <PencilIcon /> : undefined,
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

  // An editor replaces the row; in a grid it takes the whole width.
  const inGrid = (node: ReactNode) =>
    tile ? (
      <div data-full className="w-full">
        {node}
      </div>
    ) : (
      node
    );

  if (editing && editor === "position") {
    return inGrid(
      <PositionEditor
        entry={entry}
        title={title}
        onSave={(next) => editing.setPosition(entry, next)}
        onClose={close}
      />,
    );
  }

  if (editing && editor === "note" && !tile) {
    return inGrid(
      <EntryNoteEditor
        note={entry.note ?? ""}
        title={title}
        onSave={(next) => editing.setNote(entry, next)}
        onClose={close}
      />,
    );
  }

  if (editing && editor === "tag") {
    return inGrid(
      <EntryTagEditor
        tag={entry.tag ?? ""}
        title={title}
        onSave={(next) => editing.setTag(entry, next)}
        onClose={close}
      />,
    );
  }

  if (editing && editor === "rename" && !card) {
    return inGrid(
      <EntryEditor
        type={type}
        entry={entry}
        onSave={(next) => editing.rename(entry, next)}
        onClose={() => setEditor("closed")}
      />,
    );
  }

  // While entries are picked to delete, the check is the pick instead.
  const selection = editing?.selection;
  const picked = selection?.picked.includes(entry.id) ?? false;
  const checkbox = (
    <Checkbox
      checked={selection ? picked : entry.watched}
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
      onChange={selection ? () => selection.toggle(entry.id) : onToggle}
      aria-label={
        selection ? `Select: ${title}` : `${progressWords(type).Done}: ${title}`
      }
    />
  );

  const nextPill = next && !selection && (
    <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-surface px-2.5 text-xs font-bold text-accent-hover shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_26%,transparent)]">
      Next
    </span>
  );

  const text = (
    <span className="min-w-0 flex-1">
      <span className="block text-[15px] leading-snug font-semibold break-words">
        {title}
        {/* A collection's films the collection had from the source, not ones
            added later. A single movie has no check to compare with. */}
        {/* Only a collection that has a source can say which films it had. */}
        {type === "collection" &&
          editing?.sourced &&
          entry.tmdbId &&
          !entry.addedAt && <SourceMark label="In the original TMDB list" />}
        {/* An episode or chapter the source lists, as opposed to one you added. */}
        {!isMovieType(type) && entry.fromSource && (
          <SourceMark label="From the online source" />
        )}
      </span>
      {details && (
        <span className="block text-[12.5px] text-secondary">{details}</span>
      )}
      {position && (
        <span className="mt-1 block text-caption font-medium">{stoppedAt}</span>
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
  );

  // A finished movie's menu is left out when it would have nothing to offer.
  // Only "Mark as movie" is left for one, until it has been said.
  const bare = movie && entry.watched && entry.isShort === false;
  const menu = editing && !bare && !selection && (
    <ActionMenu
      label={`Options: ${title}`}
      infoIcon={movie ? <ClockIcon /> : undefined}
      // A movie's card already says it isn't started.
      info={
        movie && !entry.watched && !position
          ? undefined
          : finishedInfo(type, entry)
      }
      actions={actions}
      triggerRef={menuButton}
      autoFocus={editor === "closed"}
      // The same look as the title box's ⋮ button.
      popupClassName={movie ? "w-[290px] shadow-(--shadow-popover)" : undefined}
      className={cn(
        "data-popup-open:bg-surface data-popup-open:text-accent-hover data-popup-open:shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_3px_var(--ring)]",
        "ml-2 size-9 touch-none rounded-[12px] select-none [-webkit-touch-callout:none] hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:size-10 [&_svg]:size-[18px]",
        // On an episode or chapter row tinted with the accent, the ⋮ is white.
        movie && "ml-0 size-10",
        (!isMovieType(type) && (entry.watched || next)) ||
          (movie && entry.watched)
          ? "bg-surface"
          : "bg-hover",
      )}
      keepFocus={() => {
        const keep = renaming.current;
        renaming.current = false;
        return keep;
      }}
      // Nothing to move past when there is only one entry, so no hold to drag.
      hold={
        editing.all.length > 1
          ? { ...drag, description: "Hold and drag to move" }
          : undefined
      }
    />
  );

  // Where the menu was, a picked entry shows it is for deleting.
  const trash = selection && picked && (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-danger [&_svg]:size-4",
        // On a poster tile the trash sits on the same tint as the library's ⋯ button.
        tile ? "bg-(--pill-bg)" : "bg-hover",
      )}
    >
      <TrashIcon />
    </span>
  );

  const dialog = showInfo && editing && entry.tmdbId && (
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
  );

  const status = entryStatusOf(entry);
  // Hovering the toggle shows what a tap would make it, but not from the menu.
  const preview = !entry.watched && status !== "done";

  // In a collection the poster is the toggle, in place of the checkbox.
  const toggleLabel = `${progressWords(type).Done}: ${title}`;

  // A movie's page is one film: a card of its own.
  if (movie) {
    return (
      <>
        <MovieEntryCard
          entry={entry}
          title={title}
          details={[
            entry.releaseDate && formatDate(entry.releaseDate),
            entry.tag,
            kind || "Movie",
            added,
          ]
            .filter(Boolean)
            .join(" · ")}
          position={position}
          onToggle={onToggle}
          menu={menu}
        />
        {dialog}
      </>
    );
  }

  if (card) {
    const watchedOn = shortDate(entry.watchedAt);
    const filmMenu = editing && (
      <FilmMenu
        entryId={entry.id}
        title={title}
        posterUrl={posterUrl}
        meta={[kind, year].filter(Boolean).join(" · ")}
        watched={entry.watched}
        watchedOn={entry.watched ? watchedOn : undefined}
        state={
          entry.watched || entry.position
            ? finishedInfo(type, entry)
            : `Not ${progressWords(type).done} yet`
        }
        onStop={stoppable ? () => open("position") : undefined}
        noteLabel={entry.note ? "Edit note" : "Add note"}
        onNote={() => open("note")}
        tagLabel={entry.tag ? "Edit tag" : "Set tag"}
        onTag={() => open("tag")}
        onRename={() => open("rename")}
        short={entry.isShort === true}
        onShort={(short) => editing.setShort(entry, short)}
        move={
          editing.all.length > 1
            ? {
                up: previousId
                  ? () => editing.move(entry.id, previousId)
                  : undefined,
                down: followingId
                  ? () => editing.move(entry.id, followingId)
                  : undefined,
              }
            : undefined
        }
        onInfo={
          entry.tmdbId
            ? () => {
                renaming.current = true;
                setShowInfo(true);
              }
            : undefined
        }
        // One entry always stays.
        onDelete={
          editing.all.length > 1 ? () => editing.remove(entry) : undefined
        }
        triggerRef={menuButton}
        autoFocus={editor === "closed"}
        keepFocus={() => {
          const keep = renaming.current;
          renaming.current = false;
          return keep;
        }}
        hold={
          editing.all.length > 1
            ? { ...drag, description: "Hold and drag to move" }
            : undefined
        }
        className={cn(
          tile
            ? // Wider to a finger than it looks.
              "relative size-[34px] touch-none rounded-[11px] bg-(--pill-bg) text-(--pill-ink-muted) shadow-(--shadow-deck-pill) backdrop-blur-[6px] select-none [-webkit-touch-callout:none] group-hover/film:bg-(--pill-bg-solid) group-hover/film:text-(--pill-ink) before:absolute before:-inset-[5px] focus-visible:shadow-[0_0_0_3px_var(--ring)] data-popup-open:bg-(--pill-bg-solid) data-popup-open:text-(--pill-ink) [&_svg]:size-[18px]"
            : cn(
                "relative size-9 shrink-0 touch-none rounded-[12px] text-secondary select-none [-webkit-touch-callout:none] hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] data-popup-open:bg-surface data-popup-open:text-accent-hover data-popup-open:shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_3px_var(--ring)] min-[720px]:size-10 [&_svg]:size-[18px]",
                next ? "bg-surface/70" : "bg-hover",
              ),
        )}
      />
    );
    // What a film's row and its tile both say.
    const shared = {
      entryId: entry.id,
      title,
      posterUrl,
      // Only a collection that has a source can say which films it had.
      mark: editing?.sourced && entry.tmdbId && !entry.addedAt && (
        <SourceMark label="In the original TMDB list" />
      ),
      next,
      kind,
      year,
      tag: entry.tag,
      added,
      stoppedAt: position ? stoppedAt : undefined,
      note: entry.note,
      watchedOn: entry.watched ? watchedOn : undefined,
      status,
      toggleLabel,
      pressed: selection ? picked : entry.watched,
      onToggle: selection ? () => selection.toggle(entry.id) : onToggle,
      picked: selection ? picked : undefined,
      onOpenNote: () => setShowNote(true),
    };
    if (editing && editor === "rename" && !tile) {
      return inGrid(
        <EntryEditor
          type={type}
          entry={entry}
          row={<FilmCard {...shared} preview={false} end={null} renaming />}
          onSave={(next) => editing.rename(entry, next)}
          onClose={close}
        />,
      );
    }
    return (
      <>
        {tile ? (
          <FilmTile
            {...shared}
            editingNow={editor === "rename" || editor === "note"}
            end={selection ? trash : filmMenu}
          />
        ) : (
          <FilmCard
            {...shared}
            preview={preview}
            end={
              selection ? (
                <span className="flex items-center gap-1 self-center">
                  {trash}
                  <ListStatus
                    status={entry.watched ? "done" : next ? "progress" : "new"}
                  />
                </span>
              ) : (
                filmMenu
              )
            }
          />
        )}
        {dialog}
        {tile && editing && (editor === "rename" || editor === "note") && (
          <FilmEditPopover
            key={editor}
            kind={editor}
            entryId={entry.id}
            title={title}
            posterUrl={posterUrl}
            note={entry.note ?? ""}
            anchor={() => menuButton.current?.closest("li") ?? null}
            onSave={(next) =>
              editor === "rename"
                ? editing.rename(entry, next)
                : editing.setNote(entry, next)
            }
            onClose={() => {
              menuButton.current?.focus();
              setEditor("closed");
            }}
          />
        )}
        {showNote && entry.note && (
          <FilmNoteDialog
            title={title}
            note={entry.note}
            onEdit={() => {
              setShowNote(false);
              open("note");
            }}
            onClose={() => setShowNote(false)}
          />
        )}
      </>
    );
  }

  return (
    <>
      <div
        className={cn(
          // An episode or chapter row fills its list item, so its edges meet the hover.
          isMovieType(type) && "mx-1.5",
          // An episode or chapter row keeps the same inset on the right as the label has on the left.
          !isMovieType(type) && "pr-3",
          "flex items-center gap-1 rounded-[12px] transition-colors duration-(--dur-fast) ease-(--ease)",
          // Where you are up to is tinted; finished rows are plain.
          // While picking, the row has no tint or accent border.
          next &&
            (selection
              ? ""
              : "bg-accent-soft shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_26%,transparent)]"),
        )}
      >
        <label
          onClick={selection ? () => selection.toggle(entry.id) : undefined}
          className={cn(
            "flex min-h-[57px] min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-[12px] px-3 py-1.5 transition-colors duration-(--dur-fast) ease-(--ease)",
          )}
        >
          {selection ? <SelectMark checked={picked} /> : checkbox}
          {text}
          {nextPill}
        </label>
        {trash}
        {menu}
        {/* While picking, the status sits at the far right, after the trash. */}
        {selection && (
          <ListStatus
            status={entry.watched ? "done" : next ? "progress" : "new"}
          />
        )}
      </div>
      {dialog}
    </>
  );
}
