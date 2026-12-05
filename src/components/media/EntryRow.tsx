"use client";

import { Fragment, useRef, useState, type ReactNode } from "react";
import { Checkbox } from "@/components/ui/Checkbox";
import { ActionMenu, type MenuAction } from "@/components/ui/ActionMenu";
import { BookmarkIcon, ClockIcon, DoneIcon } from "@/components/ui/icons";
import { StatusWithPreview } from "@/components/ui/ListStatusPill";
import { SelectMark } from "@/components/ui/SelectMark";
import { Tip } from "@/components/ui/tip";
import { StatusMark } from "@/components/ui/StatusMark";
import { TrashIcon } from "@/components/ui/icons";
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
import { entryStatusOf, STATUS_LABEL } from "@/lib/status";
import type { Entry, MediaType } from "@/types/media";
import { useEntryEditing } from "./EntryEditing";
import { EntryEditor } from "./EntryEditor";
import { EntryInfoDialog } from "./EntryInfoDialog";
import { EntryNoteEditor } from "./EntryNoteEditor";
import { EntryTagEditor } from "./EntryTagEditor";
import { PositionEditor } from "./PositionEditor";
import { Poster } from "./Poster";
import { SourceMark } from "./SourceMark";
import { useDragSort } from "./useDragSort";

// A collection's films as cards, with the same columns as All Library's rows.
// Under 900px only the title, status and menu remain.
const CARD_COLUMNS =
  "grid-cols-[minmax(0,1fr)_auto_auto] min-[900px]:grid-cols-[minmax(0,1fr)_120px_64px_128px_auto]";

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
  const menuButton = useRef<HTMLButtonElement>(null);
  const title = rowTitle(type, entry);
  const film = isMovieType(type);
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
  // On a wide list the date and kind are columns, so only these stay here.
  const extras = [entry.tag, added].filter(Boolean).join(" · ");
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

  // An editor replaces the row; in a grid it takes the whole width.
  const inGrid = (node: ReactNode) =>
    tile ? <div className="col-span-full">{node}</div> : node;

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

  if (editing && editor === "note") {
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

  if (editing && editor === "rename") {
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
        <span
          className={cn(
            "block text-[12.5px] text-secondary",
            // The card's columns carry the date and kind on a wide list.
            card && !tile && "min-[900px]:hidden",
          )}
        >
          {details}
        </span>
      )}
      {card && !tile && extras && (
        <span className="hidden text-[12.5px] text-secondary min-[900px]:block">
          {extras}
        </span>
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

  // A finished movie's row is not a control: its Unmark button, in the row, unwatches it.
  const finishedMovie = type === "movie" && entry.watched;
  // A watched movie has no ⋮ menu: its Unmark button is the only action.
  const menu = editing && !finishedMovie && !selection && (
    <ActionMenu
      label={`Options: ${title}`}
      info={finishedInfo(type, entry)}
      actions={actions}
      triggerRef={menuButton}
      autoFocus={editor === "closed"}
      // The same look as the title box's ⋮ button.
      className={cn(
        "ml-2 size-9 touch-none rounded-[12px] select-none [-webkit-touch-callout:none] hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:size-10 [&_svg]:size-[18px]",
        // On an episode or chapter row tinted with the accent, the ⋮ is white.
        !isMovieType(type) && (entry.watched || next)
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
  const toggleFocus =
    "outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";

  if (card && tile) {
    // The type and the tag, as two badges with a divider between them.
    const badges = [kind, entry.tag].filter(Boolean);
    const dateLine = [entry.releaseDate && formatDate(entry.releaseDate), added]
      .filter(Boolean)
      .join(" · ");
    const pillStatus = entry.watched ? "done" : next ? "progress" : "new";
    return (
      <>
        {/* The same poster tile as the library grid: poster on top, details below. */}
        <div className="group relative flex w-full min-w-0 flex-col">
          <button
            type="button"
            aria-pressed={selection ? picked : entry.watched}
            aria-label={toggleLabel}
            onClick={selection ? () => selection.toggle(entry.id) : onToggle}
            className={cn(
              "flex min-w-0 flex-1 cursor-pointer flex-col text-left",
              toggleFocus,
            )}
          >
            <span className="relative block aspect-2/3 w-full overflow-hidden rounded-md bg-hover shadow-(--shadow-media) transition-[translate,box-shadow] duration-150 ease-out group-hover:-translate-y-[3px] group-hover:shadow-(--shadow-media-hover) motion-reduce:transition-shadow motion-reduce:group-hover:translate-y-0">
              <Poster
                id={entry.id}
                title={title}
                src={posterUrl}
                className="absolute inset-0 size-full rounded-none text-large-title"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-(image:--card-scrim)"
              />
              {selection && (
                <span aria-hidden="true" className="absolute top-2 left-2">
                  <SelectMark
                    checked={picked}
                    className="size-8 [&_svg]:size-4"
                  />
                </span>
              )}
              {!selection && (
                <span className="absolute bottom-2 left-2 flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "inline-flex h-6 items-center gap-1 rounded-full pr-[9px] pl-[7px] text-[0.71875rem] font-semibold whitespace-nowrap [&_svg]:size-3",
                      pillStatus === "done"
                        ? "bg-accent text-on-accent shadow-[inset_0_1px_0_rgb(255_255_255/0.22)]"
                        : cn(
                            "bg-(--pill-bg)",
                            pillStatus === "progress"
                              ? "text-(--pill-ink)"
                              : "text-(--pill-ink-muted)",
                          ),
                    )}
                  >
                    {pillStatus === "done" ? (
                      <DoneIcon />
                    ) : pillStatus === "progress" ? (
                      <BookmarkIcon />
                    ) : (
                      <ClockIcon />
                    )}
                    {STATUS_LABEL[pillStatus]}
                  </span>
                  {nextPill}
                </span>
              )}
            </span>
            <span className="mt-2.5 flex min-w-0 flex-col">
              <Tip label={title} oneLine>
                <span className="block truncate text-[0.84375rem] leading-[1.3] font-semibold">
                  {title}
                </span>
              </Tip>
              {dateLine && (
                <span className="mt-[3px] truncate text-[0.75rem] text-secondary">
                  {dateLine}
                </span>
              )}
              {position && (
                <span className="mt-[3px] truncate text-[0.75rem] text-secondary">
                  {stoppedAt}
                </span>
              )}
              {badges.length > 0 && (
                <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  {badges.map((badge, index) => (
                    <Fragment key={badge}>
                      {index > 0 && (
                        <span
                          aria-hidden="true"
                          className="h-3 w-px bg-border"
                        />
                      )}
                      <span className="inline-flex h-5 items-center rounded-[7px] bg-hover px-2 text-[11.5px] font-semibold text-secondary">
                        {badge}
                      </span>
                    </Fragment>
                  ))}
                </span>
              )}
              {entry.note && (
                <span className="mt-1.5 line-clamp-1 text-caption break-words text-secondary italic">
                  {entry.note}
                </span>
              )}
            </span>
          </button>
          <div className="absolute top-2 right-2">
            {trash}
            {menu}
          </div>
        </div>
        {dialog}
      </>
    );
  }

  if (card) {
    return (
      <>
        <div
          className={cn(
            "grid items-center gap-x-4 rounded-md border bg-surface py-2 pr-2 pl-2.5 transition-[border-color,box-shadow] duration-(--dur-fast) ease-(--ease)",
            // While picking, a card has no border, shadow or background of its own; only the hover colour shows.
            selection
              ? "border-transparent hover:bg-hover"
              : "border-border shadow-sm hover:border-accent/30",
            next && !selection && "border-accent/30 bg-accent-soft",
            CARD_COLUMNS,
          )}
        >
          {/* Everything but the menu is the toggle, laid out on the row's columns. */}
          <button
            type="button"
            aria-pressed={selection ? picked : entry.watched}
            aria-label={toggleLabel}
            onClick={selection ? () => selection.toggle(entry.id) : onToggle}
            className={cn(
              "group/toggle col-span-2 grid w-full min-w-0 cursor-pointer grid-cols-subgrid items-center gap-x-4 rounded-md text-left min-[900px]:col-span-4",
              toggleFocus,
            )}
          >
            <span className="flex min-w-0 items-center gap-3">
              {selection && <SelectMark checked={picked} />}
              <Poster
                id={entry.id}
                title={title}
                src={posterUrl}
                className="aspect-auto h-14 w-10 rounded-sm text-caption shadow-sm"
              />
              {text}
              {nextPill}
            </span>
            <span className="hidden min-w-0 truncate text-[0.84375rem] text-secondary min-[900px]:block">
              {kind || <span className="text-border">—</span>}
            </span>
            <span className="hidden text-[0.84375rem] text-secondary tabular-nums min-[900px]:block">
              {year || <span className="text-border">—</span>}
            </span>
            {!selection && (
              <StatusWithPreview status={status} preview={preview} />
            )}
          </button>
          {/* While picking, the trash and then the status disc sit at the far right, as on a list row. */}
          {selection ? (
            <span className="flex items-center gap-1">
              {trash}
              <ListStatus
                status={entry.watched ? "done" : next ? "progress" : "new"}
              />
            </span>
          ) : (
            menu
          )}
        </div>
        {dialog}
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
            // A movie's row has its own Mark / Unmark button, so the label is not a click.
            // Other rows highlight from their list item instead.
            type === "movie" && "pointer-events-none",
          )}
        >
          {selection ? <SelectMark checked={picked} /> : checkbox}
          {text}
          {nextPill}
        </label>
        {/* A movie is one film, so its mark sits here, left of the ⋮ menu. */}
        {type === "movie" &&
          !selection &&
          (entry.watched ? (
            <button
              type="button"
              aria-label={`Unmark ${progressWords(type).done}: ${title}`}
              onClick={onToggle}
              className="inline-flex min-h-11 shrink-0 items-center rounded-[12px] bg-hover px-3.5 text-[14px] font-semibold text-primary transition-colors duration-(--dur-fast) ease-(--ease) outline-none hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)]"
            >
              Unmark {progressWords(type).done}
            </button>
          ) : (
            <button
              type="button"
              aria-label={`Mark ${progressWords(type).done}: ${title}`}
              onClick={onToggle}
              className="inline-flex min-h-12 shrink-0 items-center gap-1.5 rounded-[12px] bg-accent px-3.5 text-[14px] font-semibold text-on-accent transition-colors duration-(--dur-fast) ease-(--ease) outline-none hover:bg-accent-hover focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-4"
            >
              <DoneIcon />
              Mark {progressWords(type).done}
            </button>
          ))}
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
