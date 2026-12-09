import type { ReactNode } from "react";
import { BookmarkIcon, ClockIcon, DoneIcon } from "@/components/ui/icons";
import { SelectMark } from "@/components/ui/SelectMark";
import { cn } from "@/lib/cn";
import { STATUS_LABEL, type Status } from "@/lib/status";
import { Dot } from "./FilmCard";
import { FilmNote } from "./FilmNote";
import { Poster } from "./Poster";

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
  toggleLabel,
  pressed,
  onToggle,
  onOpenNote,
  picked,
  end,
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
  status: Status;
  toggleLabel: string;
  pressed: boolean;
  onToggle: () => void;
  /** Opens the whole note. */
  onOpenNote: () => void;
  /** Given while films are picked to delete. */
  picked?: boolean;
  /** The menu button, or what stands in for it while picking. */
  end: ReactNode;
  /** Its popover is open: white, with the accent edge and ring. */
  editingNow?: boolean;
}) {
  const picking = picked !== undefined;
  const marked = next && !picking;

  return (
    <div
      className={cn(
        "group/film relative w-full min-w-0 rounded-[20px] border border-transparent px-2 pt-2 pb-3 transition-[background-color,border-color,box-shadow] duration-(--dur-fast) ease-(--ease) focus-within:border-(--accent-line) focus-within:shadow-(--shadow-entry-hover) hover:border-(--accent-line) hover:shadow-(--shadow-entry-hover) motion-reduce:transition-none",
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
              className={cn(
                "absolute bottom-2 left-2 inline-flex h-7 items-center gap-[5px] rounded-full px-[11px] text-[12.5px] font-semibold whitespace-nowrap shadow-(--shadow-deck-pill) [&_svg]:size-[13px]",
                status === "done"
                  ? "bg-accent text-on-accent"
                  : cn(
                      "bg-(--pill-bg-solid)",
                      status === "progress"
                        ? "text-(--pill-ink)"
                        : "text-(--pill-ink-muted)",
                    ),
              )}
            >
              {status === "done" ? (
                <DoneIcon />
              ) : status === "progress" ? (
                <BookmarkIcon />
              ) : (
                <ClockIcon />
              )}
              {STATUS_LABEL[status]}
            </span>
          </>
        )}
      </div>
      <div className="px-1 pt-2.5">
        <p className="flex items-center gap-1.5">
          <span
            title={title}
            className="truncate text-[14.5px] leading-5 font-bold"
          >
            {title}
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
              <span className="truncate">{tag}</span>
            </span>
          </p>
        ) : (
          (stoppedAt || added) && (
            <p className="mt-1.5 truncate text-[12.5px] text-muted">
              {stoppedAt || added}
            </p>
          )
        )}
        {note?.trim() && (
          <div className="mt-1.5 flex">
            <FilmNote note={note} title={title} short onOpen={onOpenNote} />
          </div>
        )}
      </div>
      <div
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
