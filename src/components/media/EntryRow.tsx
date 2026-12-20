"use client";

import { useRef, useState, type ReactNode } from "react";
import { useLibrary } from "@/context/LibraryProvider";
import { linkLabel } from "@/lib/sources";
import { Checkbox } from "@/components/ui/Checkbox";
import { ActionMenu, type MenuAction } from "@/components/ui/ActionMenu";
import { SelectMark } from "@/components/ui/SelectMark";
import { StatusMark } from "@/components/ui/StatusMark";
import {
  ClockIcon,
  DoneIcon,
  FilmIcon,
  FlagIcon,
  SkipIcon,
  TrashIcon,
} from "@/components/ui/icons";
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
import { entryStatusOf, isFinished, type EntryStatus } from "@/lib/status";
import type { Entry, MediaType } from "@/types/media";
import { useEntryEditing } from "./EntryEditing";
import { EntryEditor } from "./EntryEditor";
import { EntryInfoDialog } from "./EntryInfoDialog";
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
import { useLongPress } from "./useLongPress";
import { LOCALE } from "@/lib/locale";

/**
 * An episode, chapter or release: tap to toggle, ⋮ for its menu, hold ⋮ to move.
 * A collection's films are cards, in a list or, with `tile`, in a grid.
 */

/** A list row's status while picking: the icon in a hover-coloured disc, like an empty select circle. */
/** The status as an icon alone, for a row while it is being picked. */
export function ListStatus({ status }: { status: EntryStatus }) {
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
    ? new Date(iso).toLocaleDateString(LOCALE, { dateStyle: "medium" })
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
    "idle" | "rename" | "position" | "tag" | "closed"
  >("idle");
  // The editor takes focus itself, so the menu must not pull it back.
  const renaming = useRef(false);
  const [showInfo, setShowInfo] = useState(false);
  // The film's note and link window, and the tab it opens on.
  const [filmTab, setFilmTab] = useState<{
    tab: "notes" | "link";
    /** Opened from the ⋮ menu: focus goes back to it on closing. */
    menu?: boolean;
  } | null>(null);
  const { library } = useLibrary();
  const parent = library.find((other) => other.id === editing?.itemId);
  const menuButton = useRef<HTMLButtonElement>(null);
  const openMenu = useRef<() => void>(null);
  // Held down, a row or tile opens its menu; not while picking to delete.
  const longPress = useLongPress(
    editing && !editing.selection ? () => openMenu.current?.() : undefined,
  );
  const title = rowTitle(type, entry);
  const movie = type === "movie";
  // A movie's page is one film, so it isn't shown as the place you are up to.
  const showNext = isNext && type !== "movie";
  const next = showNext && !isFinished(entry);
  // Skipped, on its own or with its title: nothing to mark until unskipped.
  const locked =
    !entry.watched && Boolean(entry.skipped || editing?.titleSkipped);
  // A collection's films are cards; a movie's page keeps its plain row.
  const card = type === "collection";
  const stoppable = canStop(type) && !isFinished(entry) && !locked;
  const position = stoppable ? entry.position : undefined;
  const open = (panel: "rename" | "position" | "tag") => {
    renaming.current = true;
    setEditor(panel);
  };
  const close = () => setEditor("closed");
  /** From the ⋮ menu: it lets focus stay where the window puts it. */
  const fromMenu = (tab: "notes" | "link") => {
    renaming.current = true;
    setFilmTab({ tab, menu: true });
  };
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

  // The movie page's own short menu; every other entry has the grouped one.
  const actions: MenuAction[] = editing
    ? [
        ...(entry.skipped
          ? [
              {
                label: "Unskip",
                icon: <SkipIcon />,
                onSelect: () => editing.skip(entry, false),
              },
            ]
          : []),
        ...(stoppable
          ? [
              {
                label: "Set where I stopped",
                icon: <FlagIcon />,
                onSelect: () => open("position"),
              },
            ]
          : []),
        // One switch that flips between the two: a movie offers "short film",
        // anything else offers "movie". It is off until pressed.
        {
          label:
            entry.isShort === false ? "Mark as short film" : "Mark as movie",
          icon: <FilmIcon />,
          toggle: false,
          onSelect: () => editing.setShort(entry, entry.isShort === false),
        },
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

  const status = locked ? "skipped" : entryStatusOf(entry);

  // While entries are picked to delete, the check is the pick instead.
  const selection = editing?.selection;
  const picked = selection?.picked.includes(entry.id) ?? false;
  const checkbox = (
    <Checkbox
      checked={selection ? picked : entry.watched}
      next={showNext}
      skipped={locked}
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
      {isMovieType(type) ? (
        <span className="block text-[15px] leading-snug font-semibold break-words">
          {title}
          {/* A collection's films the collection had from the source, not ones
            added later. A single movie has no check to compare with. */}
          {/* Only a collection that has a source can say which films it had. */}
          {type === "collection" &&
            editing?.sourced &&
            entry.tmdbId &&
            !entry.addedAt && <SourceMark label="In the original TMDB list" />}
        </span>
      ) : (
        // An episode's or chapter's name takes up to two lines;
        // the mark for the online source stays in sight beside it.
        <span className="flex min-w-0 items-center text-[15px] leading-snug font-semibold">
          <span className="line-clamp-2 min-w-0 [overflow-wrap:anywhere]">
            {title}
          </span>
          {entry.fromSource && <SourceMark label="From the online source" />}
        </span>
      )}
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
  const watchedOn = shortDate(entry.watchedAt);
  const movieMenu = editing && (
    <ActionMenu
      label={`Options: ${title}`}
      infoIcon={<ClockIcon />}
      // The movie's card already says it isn't started.
      info={
        !isFinished(entry) && !position ? undefined : finishedInfo(type, entry)
      }
      actions={actions}
      triggerRef={menuButton}
      autoFocus={editor === "closed"}
      popupClassName="w-[290px] shadow-(--shadow-popover)"
      className={cn(
        "size-10 rounded-[12px] hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] data-popup-open:bg-surface data-popup-open:text-accent-hover data-popup-open:shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_3px_var(--ring)] [&_svg]:size-[18px]",
        entry.watched ? "bg-surface" : "bg-hover",
      )}
    />
  );

  const groupedMenu = editing && (
    <FilmMenu
      entryId={entry.id}
      title={title}
      posterUrl={posterUrl}
      poster={card}
      meta={card ? [kind, year].filter(Boolean).join(" · ") : details}
      watched={entry.watched}
      watchedOn={entry.watched ? watchedOn : undefined}
      state={
        isFinished(entry) || entry.position
          ? finishedInfo(type, entry)
          : `Not ${progressWords(type).done} yet`
      }
      onStop={stoppable ? () => open("position") : undefined}
      skipped={entry.skipped}
      onSkip={
        !entry.watched && !editing.titleSkipped
          ? () => editing.skip(entry, !entry.skipped)
          : undefined
      }
      hasNote={Boolean(entry.note)}
      onNote={card && parent ? () => fromMenu("notes") : undefined}
      hasLink={Boolean(entry.link?.url)}
      onLink={card && parent ? () => fromMenu("link") : undefined}
      tagLabel={entry.tag ? "Edit tag" : "Set tag"}
      onTag={card ? () => open("tag") : undefined}
      onRename={() => open("rename")}
      short={entry.isShort === true}
      onShort={card ? (short) => editing.setShort(entry, short) : undefined}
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
      openRef={openMenu}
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
            "relative size-[34px] touch-none rounded-[11px] bg-(--pill-bg) text-(--pill-ink-muted) shadow-(--shadow-deck-pill) backdrop-blur-[6px] select-none [-webkit-touch-callout:none] group-hover/film:bg-(--pill-bg-solid) group-hover/film:text-(--pill-ink) before:absolute before:-inset-[5px] hover:bg-accent! hover:text-on-accent! focus-visible:shadow-[0_0_0_3px_var(--ring)] data-popup-open:bg-(--pill-bg-solid) data-popup-open:text-(--pill-ink) [&_svg]:size-[18px]"
          : cn(
              "relative size-9 shrink-0 touch-none rounded-[12px] text-secondary select-none [-webkit-touch-callout:none] hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] data-popup-open:bg-surface data-popup-open:text-accent-hover data-popup-open:shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_3px_var(--ring)] min-[720px]:size-10 [&_svg]:size-[18px]",
              (card ? next : entry.watched || next)
                ? card
                  ? "bg-surface/70"
                  : "bg-surface"
                : "bg-hover",
              !card && "ml-2",
            ),
      )}
    />
  );
  // Where the menu was, a picked entry shows it is for deleting.
  const trash = selection && (
    <span
      aria-hidden="true"
      // The icon alone, in a row and on a tile.
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-pick [&_svg]:size-4"
    >
      {/* The place is kept when not picked, so the status doesn't move. */}
      {picked && <TrashIcon />}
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

  // Hovering the toggle shows what a tap would make it, but not from the menu.
  const preview = !entry.watched && !locked;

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
          onUnskip={() => editing?.skip(entry, false)}
          menu={movieMenu}
        />
        {dialog}
      </>
    );
  }

  if (card) {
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
      onOpenNote: () => setFilmTab({ tab: "notes" }),
      link: entry.link ? linkLabel(entry.link) : undefined,
      onOpenLink: () => setFilmTab({ tab: "link" }),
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
            preview={preview}
            longPress={longPress}
            editingNow={editor === "rename"}
            end={selection ? trash : groupedMenu}
          />
        ) : (
          <FilmCard
            {...shared}
            preview={preview}
            longPress={longPress}
            end={
              selection ? (
                <span className="flex items-center gap-1 self-center">
                  <ListStatus
                    status={
                      entry.watched || locked
                        ? status
                        : next
                          ? "progress"
                          : "new"
                    }
                  />
                  {trash}
                </span>
              ) : (
                groupedMenu
              )
            }
          />
        )}
        {dialog}
        {tile && editing && editor === "rename" && (
          <FilmEditPopover
            key={editor}
            kind={editor}
            entryId={entry.id}
            title={title}
            posterUrl={posterUrl}
            note={entry.note ?? ""}
            anchor={() => menuButton.current?.closest("li") ?? null}
            onSave={(next) => editing.rename(entry, next)}
            onClose={() => {
              menuButton.current?.focus();
              setEditor("closed");
            }}
          />
        )}
        {filmTab && parent && (
          <FilmNoteDialog
            title={title}
            item={parent}
            entry={entry}
            meta={[kind, year].filter(Boolean).join(" · ")}
            tab={filmTab.tab}
            returnFocus={filmTab.menu ? menuButton : undefined}
            onSaveNote={(next) => editing?.setNote(entry, next)}
            onClose={() => setFilmTab(null)}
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
          {...longPress}
          title={isMovieType(type) ? undefined : title}
          onClick={selection ? () => selection.toggle(entry.id) : undefined}
          className={cn(
            "group/row flex min-h-[57px] min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-[12px] px-3 py-1.5 transition-colors duration-(--dur-fast) ease-(--ease) max-[1024.98px]:transition-[background-color,scale] max-[1024.98px]:select-none max-[1024.98px]:[-webkit-touch-callout:none] max-[1024.98px]:active:scale-[0.98] [@media(hover:none)]:select-none",
          )}
        >
          {selection ? (
            <SelectMark checked={picked} />
          ) : entry.watched || locked ? (
            checkbox
          ) : (
            // Over the row, the Done a tap would make fades in on the mark.
            <span className="relative inline-flex shrink-0">
              {checkbox}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid place-items-center rounded-full bg-surface text-accent-hover opacity-0 transition-opacity duration-(--dur-fast) ease-(--ease) group-hover/row:opacity-100 motion-reduce:transition-none [&_svg]:size-[18px]"
              >
                <DoneIcon />
              </span>
            </span>
          )}
          {text}
          {nextPill}
        </label>
        {!selection && groupedMenu}
        {/* While picking, the status, then the trash at the far right. */}
        {selection && (
          <ListStatus
            status={
              entry.watched || locked ? status : next ? "progress" : "new"
            }
          />
        )}
        {trash}
      </div>
      {dialog}
    </>
  );
}
