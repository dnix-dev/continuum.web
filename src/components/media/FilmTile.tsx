import { useState, type ReactNode } from "react";
import {
  BookmarkIcon,
  ClockIcon,
  DoneIcon,
  SkipIcon,
} from "@/components/ui/icons";
import { SelectMark } from "@/components/ui/SelectMark";
import { cn } from "@/lib/cn";
import {
  ENTRY_STATUS_LABEL,
  STATUS_LABEL,
  type EntryStatus,
} from "@/lib/status";
import { Dot } from "./FilmCard";
import { FilmLink } from "./FilmLink";
import { FilmNote } from "./FilmNote";
import type { LongPress } from "./useLongPress";
import { Poster } from "./Poster";
import { Marquee } from "@/components/ui/Marquee";

const PILL =
  "inline-flex h-7 justify-self-start items-center gap-[5px] rounded-full px-[11px] text-[12.5px] font-semibold whitespace-nowrap shadow-(--shadow-deck-pill) [&_svg]:size-[13px]";

/**
 * A collection film as a tile of the grid, saying what its row says: the poster
 * with its status, then the name, what it is, its tag or when it was added, and
 * the first line of its note; a line with nothing to say takes no room.
 */
export function FilmTile({
  entryId,
  title,
  posterUrl,
  mark,
  next,
  kind,
  year,
  tag,
  added,
  stoppedAt,
  note,
  watchedOn,
  status,
  preview = false,
  toggleLabel,
  pressed,
  onToggle,
  onOpenNote,
  link,
  onOpenLink,
  picked,
  end,
  longPress,
  editingNow = false,
}: {
  entryId: string;
  title: string;
  posterUrl?: string;
  mark?: ReactNode;
  next: boolean;
  kind: string;
  year: string;
  tag?: string;
  added: string;
  stoppedAt?: string;
  note?: string;
  watchedOn?: string;
  status: EntryStatus;
  /** Not done yet: hovering the tile shows the Done a tap would make. */
  preview?: boolean;
  toggleLabel: string;
  pressed: boolean;
  onToggle: () => void;
  /** Opens the whole note. */
  onOpenNote: () => void;
  /** The film's own link, as the site it goes to; and a way to open it. */
  link?: string;
  onOpenLink: () => void;
  /** Given while films are picked to delete. */
  picked?: boolean;
  /** The menu button, or what stands in for it while picking. */
  end: ReactNode;
  /** Holding the row or tile down opens its menu. */
  longPress?: LongPress;
  /** Its popover is open: white, with the accent edge and ring. */
  editingNow?: boolean;
}) {
  const picking = picked !== undefined;
  // The menu button is not the tile's tap, so over it no Done is previewed.
  const [overMenu, setOverMenu] = useState(false);
  const marked = next && !picking;

  return (
    <div
      {...longPress}
      data-over-menu={overMenu || undefined}
      className={cn(
        "group/toggle group/film relative w-full min-w-0 rounded-[20px] border border-transparent px-2 pt-2 pb-3 transition-[background-color,border-color,box-shadow,scale] duration-(--dur-fast) ease-(--ease) focus-within:border-(--accent-line) focus-within:shadow-(--shadow-entry-hover) hover:border-(--accent-line) hover:shadow-(--shadow-entry-hover) motion-reduce:transition-none max-[1024.98px]:select-none max-[1024.98px]:has-[>button:active]:scale-[0.98] [@media(hover:none)]:select-none [@media(hover:none)]:[-webkit-touch-callout:none]",
        editingNow
          ? "border-accent! bg-surface shadow-(--shadow-field-focus) hover:border-accent"
          : picking
            ? "border-transparent! shadow-none! hover:border-transparent! hover:shadow-none!"
            : marked
              ? "border-(--accent-line) bg-(--cover-wash)"
              : "focus-within:bg-surface hover:bg-surface",
      )}
    >
      {/* Stretched over the tile, beside the menu and never round it. */}
      <button
        type="button"
        aria-pressed={pressed}
        aria-label={toggleLabel}
        // It covers the whole box, so hovering anywhere gives the full name.
        title={title}
        onClick={onToggle}
        className="absolute inset-0 z-[1] cursor-pointer rounded-[20px] outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]"
      />
      <div
        className={cn(
          "relative aspect-2/3 w-full overflow-hidden rounded-[14px] bg-hover",
          // Picked to be deleted: the red is on the cover alone.
          picking
            ? picked
              ? "shadow-(--shadow-media-danger)"
              : "shadow-(--shadow-poster-row) group-hover/film:shadow-(--shadow-media-danger)"
            : "shadow-(--shadow-poster-row)",
        )}
      >
        <Poster
          id={entryId}
          title={title}
          src={posterUrl}
          className="absolute inset-0 size-full rounded-none text-large-title"
        />
        {picking ? (
          <span className="absolute top-2 left-2">
            <SelectMark checked={picked} className="size-8 [&_svg]:size-4" />
          </span>
        ) : (
          <>
            {next && (
              <span className="absolute top-2 left-2 inline-flex h-[26px] items-center rounded-full bg-(--pill-bg-solid) px-2.5 text-[12px] font-bold text-(--pill-ink) shadow-(--shadow-deck-pill) ring-1 ring-(--accent-line) ring-inset">
                Next
              </span>
            )}
            <span
              title={watchedOn && `Watched ${watchedOn}`}
              className="absolute bottom-2 left-2 grid"
            >
              {/* The two take turns, so their words never overlap half-faded. */}
              <span
                className={cn(
                  PILL,
                  "[grid-area:1/1]",
                  status === "done"
                    ? "bg-(--success) text-(--on-success)"
                    : cn(
                        "bg-(--pill-bg-solid)",
                        status === "progress"
                          ? "text-(--pill-ink)"
                          : "text-(--pill-ink-muted)",
                      ),
                  preview &&
                    "transition-opacity delay-150 duration-150 motion-reduce:transition-none motion-reduce:delay-0 min-[1025px]:[@media(hover:hover)]:group-[:hover:not([data-over-menu])]/toggle:opacity-0 min-[1025px]:[@media(hover:hover)]:group-[:hover:not([data-over-menu])]/toggle:delay-0",
                )}
              >
                {status === "done" ? (
                  <DoneIcon />
                ) : status === "progress" ? (
                  <BookmarkIcon />
                ) : status === "skipped" ? (
                  <SkipIcon />
                ) : (
                  <ClockIcon />
                )}
                {ENTRY_STATUS_LABEL[status]}
              </span>
              {preview && (
                <span
                  aria-hidden="true"
                  className={cn(
                    PILL,
                    "bg-(--success) text-(--on-success) opacity-0 transition-opacity duration-150 [grid-area:1/1] motion-reduce:transition-none motion-reduce:delay-0 min-[1025px]:[@media(hover:hover)]:group-[:hover:not([data-over-menu])]/toggle:opacity-100 min-[1025px]:[@media(hover:hover)]:group-[:hover:not([data-over-menu])]/toggle:delay-150",
                  )}
                >
                  <DoneIcon />
                  {STATUS_LABEL.done}
                </span>
              )}
            </span>
          </>
        )}
      </div>
      <div className="px-1 pt-2.5">
        <p className="flex items-center gap-1.5">
          <span
            title={title}
            className="min-w-0 text-[14.5px] leading-5 font-bold"
          >
            <span className="line-clamp-2 [overflow-wrap:anywhere]">
              {title}
            </span>
          </span>
          {mark && (
            <span className="relative z-[2] -ml-1.5 shrink-0">{mark}</span>
          )}
        </p>
        <p className="mt-0.5 flex h-[18px] items-center gap-1.5 text-[12.5px] whitespace-nowrap text-muted">
          {kind && <span className="font-semibold text-secondary">{kind}</span>}
          {kind && year && <Dot />}
          <span className="tabular-nums">{year}</span>
        </p>
        {tag ? (
          <p className="mt-1.5 flex">
            <span
              className={cn(
                "inline-flex h-[22px] max-w-full items-center rounded-[7px] px-2 text-[12px] font-semibold text-secondary",
                marked ? "bg-surface/70" : "bg-hover",
              )}
            >
              <span className="min-w-0">
                <Marquee>{tag}</Marquee>
              </span>
            </span>
          </p>
        ) : (
          (stoppedAt || added) && (
            <p className="mt-1.5 min-w-0 text-[12.5px] text-muted">
              <Marquee>{stoppedAt || added}</Marquee>
            </p>
          )
        )}
        {note?.trim() && (
          <div className="mt-1.5 flex">
            <FilmNote note={note} title={title} short onOpen={onOpenNote} />
          </div>
        )}
        {link && (
          <div className="mt-1.5 flex">
            <FilmLink label={link} title={title} onOpen={onOpenLink} />
          </div>
        )}
      </div>
      <div
        onPointerEnter={() => setOverMenu(true)}
        onPointerLeave={() => setOverMenu(false)}
        className={cn(
          "absolute top-[17px] right-[17px] z-[2]",
          editingNow &&
            "[&>button]:bg-(--pill-bg-solid) [&>button]:text-(--pill-ink) [&>button]:ring-[1.5px] [&>button]:ring-accent [&>button]:ring-inset",
        )}
      >
        {end}
      </div>
    </div>
  );
}
