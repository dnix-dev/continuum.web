import { useState, type ReactNode } from "react";
import { StatusWithPreview } from "@/components/ui/ListStatusPill";
import { MoreIcon } from "@/components/ui/icons";
import { SelectMark } from "@/components/ui/SelectMark";
import { cn } from "@/lib/cn";
import type { EntryStatus } from "@/lib/status";
import { FilmLink } from "./FilmLink";
import { FilmNote } from "./FilmNote";
import type { LongPress } from "./useLongPress";
import { Poster } from "./Poster";

export const Dot = () => (
  <span
    aria-hidden="true"
    className="size-[3px] shrink-0 rounded-full bg-muted/50"
  />
);

/**
 * A collection film as a row of the list: poster, name with what it is, when it
 * was watched, its status and the menu. A tap anywhere else marks it. On a
 * phone the status and date take a line of their own.
 */
export function FilmCard({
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
  preview,
  toggleLabel,
  pressed,
  onToggle,
  onOpenNote,
  link,
  onOpenLink,
  picked,
  end,
  longPress,
  renaming = false,
}: {
  entryId: string;
  title: string;
  posterUrl?: string;
  /** The globe beside a film from the source. */
  mark?: ReactNode;
  /** The film you are up to. */
  next: boolean;
  kind: string;
  year: string;
  tag?: string;
  added: string;
  stoppedAt?: string;
  note?: string;
  watchedOn?: string;
  status: EntryStatus;
  preview: boolean;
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
  /** The menu, or what stands in for it while picking. */
  end: ReactNode;
  /** Holding the row or tile down opens its menu. */
  longPress?: LongPress;
  /** Above the rename form: to look at, with its controls dimmed and off. */
  renaming?: boolean;
}) {
  const picking = picked !== undefined;
  // The menu button is not the row's tap, so over it no Done is previewed.
  const [overMenu, setOverMenu] = useState(false);
  // The tint is the form's while renaming.
  const tinted = next && !picking && !renaming;
  const extra = stoppedAt || (!tag && added);
  const parts = [
    kind && <span className="font-semibold text-secondary">{kind}</span>,
    year && <span className="tabular-nums">{year}</span>,
    tag && (
      <span
        className={cn(
          "inline-flex h-[22px] items-center rounded-[7px] px-2 text-[12px] font-semibold text-secondary",
          next ? "bg-surface/70" : "bg-hover",
        )}
      >
        {tag}
      </span>
    ),
    extra && <span>{extra}</span>,
  ].filter(Boolean);

  return (
    <div
      {...longPress}
      data-next={tinted || undefined}
      data-over-menu={overMenu || undefined}
      className={cn(
        "group/toggle group/film relative flex min-h-[76px] flex-wrap items-start gap-3 rounded-[18px] border p-3 transition-[border-color,box-shadow,scale] duration-(--dur-fast) ease-(--ease) motion-reduce:transition-none max-[1024.98px]:select-none max-[1024.98px]:has-[>button:active]:scale-[0.98] min-[720px]:flex-nowrap min-[720px]:items-center min-[720px]:gap-3.5 min-[720px]:py-2.5 min-[720px]:pr-3 min-[720px]:pl-2.5 [@media(hover:none)]:select-none [@media(hover:none)]:[-webkit-touch-callout:none]",
        renaming
          ? "rounded-none border-0"
          : picking
            ? picked
              ? "border-pick bg-pick/10 shadow-(--shadow-entry-danger)"
              : "border-transparent hover:border-pick hover:shadow-(--shadow-entry-danger)"
            : cn(
                "focus-within:border-(--accent-line) focus-within:shadow-(--shadow-entry-hover) hover:border-(--accent-line) hover:shadow-(--shadow-entry-hover)",
                next
                  ? "border-(--accent-line) bg-(--cover-wash)"
                  : "border-border bg-surface",
              ),
      )}
    >
      {/* Stretched over the row, beside the menu and never round it. */}
      <button
        type="button"
        hidden={renaming}
        aria-pressed={pressed}
        aria-label={toggleLabel}
        // It covers the whole box, so hovering anywhere gives the full name.
        title={title}
        onClick={onToggle}
        className="absolute inset-0 cursor-pointer rounded-[18px] outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]"
      />
      {picking && <SelectMark checked={picked} />}
      <Poster
        id={entryId}
        title={title}
        src={posterUrl}
        className="aspect-auto h-[66px] w-11 shrink-0 rounded-[10px] text-caption shadow-(--shadow-poster-row) min-[720px]:h-[68px] min-[720px]:w-[46px]"
      />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2">
          <span
            title={title}
            className="min-w-0 text-[15.5px] leading-[21px] font-bold"
          >
            <span className="line-clamp-2 [overflow-wrap:anywhere]">
              {title}
            </span>
          </span>
          {mark && <span className="relative -ml-1.5 shrink-0">{mark}</span>}
          {next && !picking && (
            <span className="inline-flex h-[22px] shrink-0 items-center rounded-full bg-surface px-[9px] text-[12px] font-bold text-accent-hover ring-1 ring-(--accent-line) ring-inset">
              Next
            </span>
          )}
        </p>
        {parts.length > 0 && (
          <p className="mt-[3px] flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted">
            {parts.map((part, index) => (
              <span key={index} className="flex items-center gap-2">
                {index > 0 && <Dot />}
                {part}
              </span>
            ))}
          </p>
        )}
        {note?.trim() && (
          <FilmNote
            note={note}
            title={title}
            onOpen={onOpenNote}
            className="mt-[5px]"
          />
        )}
        {link && (
          <FilmLink
            label={link}
            title={title}
            onOpen={onOpenLink}
            className="mt-[5px]"
          />
        )}
      </div>
      {!picking && (
        <div
          inert={renaming}
          className={cn(
            "flex w-full flex-row-reverse items-center justify-between gap-2 border-t pt-2.5 max-[720px]:order-last min-[720px]:w-auto min-[720px]:shrink-0 min-[720px]:flex-row min-[720px]:gap-4 min-[720px]:border-0 min-[720px]:pt-0",
            next ? "border-(--accent-line)" : "border-border",
            renaming && "opacity-45 max-[720px]:hidden",
          )}
        >
          <span className="text-right text-[12.5px] whitespace-nowrap text-muted min-[720px]:w-[150px]">
            {watchedOn && `Watched ${watchedOn}`}
          </span>
          <StatusWithPreview status={status} preview={preview} row />
        </div>
      )}
      {renaming ? (
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-hover text-secondary opacity-45 min-[720px]:size-10 [&_svg]:size-[18px]"
        >
          <MoreIcon />
        </span>
      ) : (
        // No box of its own: the row's layout is as if it were not here.
        <span
          className="contents"
          onPointerEnter={() => setOverMenu(true)}
          onPointerLeave={() => setOverMenu(false)}
        >
          {end}
        </span>
      )}
    </div>
  );
}
