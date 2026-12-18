import { useRef } from "react";
import { SkipMenu } from "@/components/group/SkipMenu";
import { useLongPress } from "@/components/media/useLongPress";
import { MarkButton } from "@/components/media/MarkButton";
import { PickMark, PickTrash } from "@/components/group/PickMarks";
import {
  DetailLine,
  dateOnly,
  FOCUS,
  GroupStatusPill,
  LinkMark,
  NextTag,
  ProgressBar,
  titleFacts,
  TypeChip,
  type TitleFacts,
} from "@/components/group/titleParts";
import { RowRelation } from "@/components/group/Relations";
import { Poster } from "@/components/media/Poster";
import { Marquee } from "@/components/ui/Marquee";
import { cn } from "@/lib/cn";
import { progressWords } from "@/lib/entries";
import { typeInfo } from "@/lib/mediaTypes";
import type { Relation } from "@/lib/collectionCheck";
import type { Entry, MediaItem } from "@/types/media";

/**
 * A title in a group as one row. The cover, then the name, type and progress,
 * then the status and the button that marks it, each in a column of its own so
 * they line up down the list. Under 720px the status and button drop to a
 * footer. The name and cover open the title.
 */
export function GroupTitleRow({
  item,
  upNext,
  onOpen,
  onMarkNext,
  onSkip,
  selection,
  rank,
  relation,
}: {
  item: MediaItem;
  /** The first title in the group that is not done. */
  upNext: boolean;
  onOpen: () => void;
  onMarkNext: (entry: Entry) => void;
  onSkip: (skipped: boolean) => void;
  /** While titles are picked to leave the group: the row toggles instead. */
  selection?: { checked: boolean; onToggle: () => void };
  /** Its place in a numbered list. */
  rank?: number;
  /** Which titles of the group list the same film, when any do. */
  relation?: Relation;
}) {
  const open = selection ? selection.onToggle : onOpen;
  const facts = titleFacts(item);
  const { status, line, next } = facts;
  const openMenu = useRef<() => void>(null);
  const skipped = item.skipped || status === "skipped";
  // A watched one has nothing to skip, unless it was skipped part-way.
  const skippable = !selection && (skipped || status !== "done");
  const longPress = useLongPress(
    skippable ? () => openMenu.current?.() : undefined,
  );
  // A collection, an anime, a TV series, or something read, with a line to show: its
  // progress goes beside the type instead of under it.
  const beside =
    !facts.film &&
    !!line &&
    (item.type === "collection" ||
      item.type === "anime" ||
      item.type === "series" ||
      typeInfo(item.type).action === "read");

  return (
    <article
      {...longPress}
      aria-label={item.title}
      className={cn(
        "relative isolate grid items-center gap-x-3 gap-y-3 rounded-[20px] border p-3 transition-[border-color,box-shadow] duration-(--dur-fast) ease-(--ease) focus-within:shadow-(--shadow-entry-hover) hover:shadow-(--shadow-entry-hover) has-[[data-relation-open]]:z-30 motion-reduce:transition-none max-[1024.98px]:select-none [@media(hover:none)]:select-none [@media(hover:none)]:[-webkit-touch-callout:none]",
        // Pointing at it rings it softly: in the accent, or in red while
        // titles are picked to be deleted.
        selection
          ? "focus-within:border-pick focus-within:shadow-(--shadow-entry-danger) hover:border-pick hover:shadow-(--shadow-entry-danger)"
          : "focus-within:border-(--accent-line) focus-within:shadow-(--shadow-entry-hover) hover:border-(--accent-line) hover:shadow-(--shadow-entry-hover)",
        // Mobile: cover | text, then the footer across. A pick mark adds a column.
        selection
          ? "grid-cols-[auto_48px_minmax(0,1fr)]"
          : "grid-cols-[48px_minmax(0,1fr)]",
        // Tablet and desktop: cover | text | status | button.
        selection
          ? "min-[720px]:grid-cols-[auto_52px_minmax(0,1fr)_116px_176px] min-[1024px]:grid-cols-[auto_52px_minmax(0,1fr)_124px_188px]"
          : "min-[720px]:grid-cols-[52px_minmax(0,1fr)_116px_176px_40px] min-[1024px]:grid-cols-[52px_minmax(0,1fr)_124px_188px_40px]",
        "min-[720px]:min-h-[100px] min-[720px]:gap-x-3.5 min-[720px]:gap-y-0 min-[720px]:py-3 min-[720px]:pr-4 min-[720px]:pl-3 min-[1024px]:gap-x-4",
        upNext && !selection
          ? "border-accent/25 bg-accent-soft"
          : "border-border bg-surface",
        // Picked to be deleted: the border warns.
        selection?.checked &&
          "border-pick bg-pick/10 shadow-(--shadow-entry-danger)",
      )}
    >
      {selection && (
        <span aria-hidden="true" className="pointer-events-none relative z-10">
          <PickMark picked={selection.checked} trash={false} />
        </span>
      )}
      <button
        type="button"
        data-hold
        onClick={open}
        aria-label={`Open ${item.title}`}
        aria-pressed={selection ? selection.checked : undefined}
        className={cn(
          "h-[70px] w-12 rounded-[10px] shadow-(--shadow-poster-row) min-[720px]:h-[76px] min-[720px]:w-[52px]",
          FOCUS,
        )}
      >
        <Poster
          id={item.id}
          title={item.title}
          src={item.posterUrl}
          eager
          className="aspect-auto size-full rounded-[10px]"
        />
      </button>

      <div className="min-w-0">
        <div className="flex items-center gap-x-2">
          {rank !== undefined && (
            <span className="shrink-0 text-[15.5px] leading-[21px] font-bold text-accent tabular-nums min-[1024px]:text-base">
              <span className="sr-only">Number </span>
              {rank}
            </span>
          )}
          <button
            type="button"
            data-hold
            onClick={open}
            aria-pressed={selection ? selection.checked : undefined}
            title={item.title}
            // Its `after` layer covers the row, so a click anywhere opens it.
            className={cn(
              "min-w-0 cursor-pointer rounded-sm text-left text-[15.5px] leading-[21px] font-bold after:absolute after:inset-0 after:rounded-[20px] min-[1024px]:text-base",
              FOCUS,
            )}
          >
            <span className="line-clamp-2 [overflow-wrap:anywhere]">
              {item.title}
            </span>
          </button>
          {upNext && <NextTag neutral={!!selection} />}
        </div>
        <div
          className={cn(
            "mt-[5px] flex items-center gap-2 text-[13.5px] text-muted",
            // With the progress beside the type, the bar shrinks to fit.
            !(facts.showProgress && beside) && "flex-wrap",
          )}
        >
          <TypeChip>{facts.type}</TypeChip>
          {item.year !== undefined && (
            <span className="text-[12px] text-muted">{item.year}</span>
          )}
          <LinkMark item={item} />
          {/* A film not started has its date beside the type; a watched one's
              goes under it. Date only, no time. */}
          {facts.date !== undefined && line && status === "new" && (
            <span>
              {line.label}{" "}
              <b className="font-semibold text-secondary">
                {dateOnly(facts.date)}
              </b>
            </span>
          )}
          {facts.showProgress && beside && (
            <RowProgress
              facts={facts}
              className="ml-2.5"
              neutral={!!selection}
            />
          )}
        </div>
        {facts.showProgress && !beside && (
          <RowProgress
            facts={facts}
            className="mt-[7px]"
            neutral={!!selection}
          />
        )}
        {facts.date !== undefined && line && status !== "new" && (
          <p className="mt-[5px] min-w-0 text-[13px] text-muted">
            <Marquee>
              {line.label}{" "}
              <b className="font-semibold text-secondary">
                {dateOnly(facts.date)}
              </b>
            </Marquee>
          </p>
        )}
        {!facts.film && line && (
          <DetailLine line={line} className="mt-[5px] text-[13px]" marquee />
        )}
        {relation && (
          <RowRelation relation={relation} tinted={upNext && !selection} />
        )}
      </div>

      {selection?.checked && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-3 z-10 min-[720px]:top-1/2 min-[720px]:right-4 min-[720px]:-translate-y-1/2"
        >
          <PickTrash />
        </span>
      )}

      {/* Under 720px a footer across the row; from there, two columns. */}
      <div
        className={cn(
          "relative z-10 flex items-center gap-2.5 border-t pt-3 min-[720px]:contents",
          selection ? "col-span-3" : "col-span-2",
          upNext && !selection ? "border-accent/25" : "border-border",
        )}
      >
        {/* One width in the footer, so every row's button lines up. */}
        <div className="w-[116px] shrink-0 min-[720px]:w-auto min-[720px]:justify-self-start">
          <GroupStatusPill status={status} neutral={!!selection} />
        </div>
        {next && !selection && (
          <div className="relative z-10 min-w-0 flex-1 min-[720px]:flex-none">
            <MarkButton
              type={item.type}
              onMark={() => onMarkNext(next)}
              label={`Mark ${progressWords(item.type).done}: ${item.title}`}
              primary={upNext}
            />
          </div>
        )}
        {skippable && (
          // Always in the last column, with or without a Mark button.
          <div className="relative z-10 ml-auto shrink-0 min-[720px]:col-start-[-2] min-[720px]:ml-0">
            <SkipMenu
              title={item.title}
              skipped={skipped}
              onSkip={onSkip}
              openRef={openMenu}
              className="size-10 rounded-[12px] text-secondary hover:bg-selected"
            />
          </div>
        )}
      </div>
    </article>
  );
}

/** "7 of 7", the bar and the percentage on one line. */
function RowProgress({
  facts,
  className,
  neutral,
}: {
  facts: TitleFacts;
  className?: string;
  neutral?: boolean;
}) {
  return (
    <p
      className={cn(
        "flex min-w-0 items-center gap-2 text-[13px] whitespace-nowrap text-muted",
        className,
      )}
    >
      <b className="text-primary">{facts.watched}</b>
      <span>of {facts.total}</span>
      <ProgressBar
        facts={facts}
        className="w-24 min-[720px]:w-[120px]"
        neutral={neutral}
      />
      <b className="text-primary">{facts.pct}%</b>
    </p>
  );
}
