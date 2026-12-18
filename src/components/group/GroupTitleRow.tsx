import { useRef } from "react";
import { CardActions, CardRest } from "@/components/group/CardActions";
import { CardLink, finishedAt, unitWord } from "@/components/group/cardParts";
import { PickMark, PickTrash } from "@/components/group/PickMarks";
import { CardRelation } from "@/components/group/Relations";
import { SkipMenu } from "@/components/group/SkipMenu";
import {
  DetailLine,
  dateOnly,
  GroupStatusPill,
  NextTag,
  ProgressBar,
  titleFacts,
  TypeChip,
} from "@/components/group/titleParts";
import { Poster } from "@/components/media/Poster";
import { useLongPress } from "@/components/media/useLongPress";
import { CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { Relation } from "@/lib/collectionCheck";
import type { Entry, MediaItem } from "@/types/media";

/**
 * A title in a group as one row, built of the same parts as its grid card. The
 * status, the button and the menu have columns of their own, so they line up
 * down the list. It goes by the list's width, which the sidebar changes, not
 * only the screen's. Under 640px the button runs across the foot.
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
  const done = status === "done";
  const finished = done ? finishedAt(item) : undefined;
  const watchedWord = facts.words.done;
  const context = !facts.film && line ? line : undefined;
  // A film says when it was added; a finished one says when it was seen.
  const added = facts.film && !done ? facts.date : undefined;

  // Beside the type where the list is wide; otherwise on the line below.
  const progress = done ? (
    <span className="flex shrink-0 items-center gap-1.5 text-[12.5px] whitespace-nowrap">
      <span
        aria-hidden="true"
        className="flex text-(--success) [&_svg]:size-3.5"
      >
        <CheckIcon />
      </span>
      <b className="font-bold text-primary">
        {watchedWord.charAt(0).toUpperCase() + watchedWord.slice(1)}
        {finished && ` ${dateOnly(finished)}`}
      </b>
    </span>
  ) : status === "progress" && !facts.film ? (
    <span className="flex min-w-0 items-center gap-2 text-[12.5px] whitespace-nowrap text-muted max-sm:w-full sm:@max-[960px]:text-[11px]">
      <ProgressBar
        facts={facts}
        label={`${facts.watched} of ${facts.total} ${unitWord(item, facts.total)}`}
        className="w-[120px] max-sm:w-auto max-sm:flex-1"
        neutral={!!selection}
      />
      <span>
        <b className="font-bold text-primary">{facts.watched}</b> of{" "}
        {facts.total}
      </span>
      <b className="font-bold text-(--accent-strong)">{facts.pct}%</b>
    </span>
  ) : null;

  // Only rows of four lines or more get more air between their lines.
  // With both the pill and what was last watched, that is so at every width;
  // with the progress too, only where it has a line of its own (under 960px).
  const tall = Boolean(relation && context);
  const tallNarrow = !tall && Boolean(progress && (relation || context));

  return (
    <article
      {...longPress}
      aria-label={item.title}
      data-next={(upNext && !selection) || undefined}
      data-selected={selection?.checked || undefined}
      // Its states (hover, focus, picked, next) are in globals.css.
      className={cn(
        "title-row relative isolate grid items-center gap-3 rounded-[20px] bg-surface p-3 has-[[data-relation-open]]:z-30 max-[1024.98px]:select-none sm:gap-x-4 sm:gap-y-0 sm:@min-[760px]:min-h-24 sm:@min-[760px]:pr-4 [@media(hover:none)]:select-none [@media(hover:none)]:[-webkit-touch-callout:none]",
        // A phone: cover, words, menu, with the button across the foot. A
        // pick mark adds a column.
        selection
          ? "grid-cols-[auto_56px_minmax(0,1fr)_32px] sm:grid-cols-[auto_60px_minmax(0,1fr)_clamp(172px,22cqw,220px)_36px] sm:@min-[760px]:grid-cols-[auto_60px_minmax(0,1fr)_128px_clamp(172px,22cqw,220px)_36px]"
          : "grid-cols-[56px_minmax(0,1fr)_32px] sm:grid-cols-[60px_minmax(0,1fr)_clamp(172px,22cqw,220px)_36px] sm:@min-[760px]:grid-cols-[60px_minmax(0,1fr)_128px_clamp(172px,22cqw,220px)_36px]",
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
        // The row draws the focus ring for this and the name.
        className="h-20 w-14 rounded-[10px] outline-none max-sm:self-start sm:h-[72px] sm:w-[60px] sm:rounded-[12px]"
      >
        <Poster
          id={item.id}
          title={item.title}
          src={item.posterUrl}
          eager
          className="aspect-auto size-full rounded-[10px] sm:rounded-[12px]"
        />
      </button>

      <div
        className={cn(
          "flex min-w-0 flex-col gap-1.5",
          tall && "sm:@max-[760px]:gap-2.5",
          tallNarrow && "sm:@max-[960px]:gap-2.5",
        )}
      >
        <div className={cn("flex min-w-0 items-center gap-2")}>
          {rank !== undefined && (
            <span className="shrink-0 text-[15px] font-bold text-accent tabular-nums sm:text-base">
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
            className="min-w-0 cursor-pointer rounded-sm text-left text-[15px] leading-[21px] font-bold outline-none after:absolute after:inset-0 after:rounded-[20px] sm:text-base"
          >
            <span className="title-card-title block truncate">
              {item.title}
            </span>
          </button>
          {upNext && !selection && <NextTag />}
          <CardLink item={item} facts={facts} />
        </div>
        <div
          className={cn(
            "flex min-h-6 min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5 @min-[960px]:flex-nowrap",
          )}
        >
          <TypeChip>{facts.type}</TypeChip>
          {item.year !== undefined && (
            <span className="text-[12.5px] text-muted">{item.year}</span>
          )}
          {added !== undefined && line && (
            <span className="text-[12.5px] whitespace-nowrap text-muted">
              {line.label} {dateOnly(added)}
            </span>
          )}
          <GroupStatusPill
            status={status}
            neutral={!!selection}
            className="h-[22px] text-[11.5px] sm:@min-[760px]:hidden"
          />
          {progress && (
            <span className="ml-1.5 hidden @min-[960px]:inline">
              {progress}
            </span>
          )}
        </div>
        {/* Where the list is narrow: the progress on a line of its own, so
            the words and the pill under it are never pushed out of the row. */}
        {progress && (
          <div
            className={cn(
              "flex min-h-6 min-w-0 items-center @min-[960px]:hidden",
            )}
          >
            {progress}
          </div>
        )}
        {/* Where the list has room, the pill follows what was last watched;
            when it doesn't fit there, it takes the line above. */}
        {(context || relation) && (
          <div className="flex min-w-0 flex-col-reverse items-start gap-1.5 sm:@min-[760px]:flex-row sm:@min-[760px]:flex-wrap-reverse sm:@min-[760px]:items-center sm:@min-[760px]:gap-x-3">
            {context && (
              <DetailLine
                line={context}
                className="max-w-full min-w-0 truncate text-[12.5px]"
              />
            )}
            {relation && (
              <CardRelation
                relation={relation}
                onOpen={open}
                flat
                className="mt-0 max-w-full shrink-0"
                listClassName="top-full left-0 mt-1.5 w-64 max-w-[70vw]"
              />
            )}
          </div>
        )}
      </div>

      {/* On a narrower list, against the button: 8px from it, whatever the
          words. */}
      <div className="hidden justify-self-start sm:@max-[960px]:-mr-2 sm:@max-[960px]:justify-self-end sm:@min-[760px]:block">
        <GroupStatusPill status={status} neutral={!!selection} />
      </div>

      <div className="relative z-10 min-w-0 max-sm:col-span-full max-sm:row-start-2">
        {next ? (
          // Kept in place, unseen, while titles are picked.
          <div className={cn(selection && "invisible")} inert={!!selection}>
            <CardActions
              type={item.type}
              title={item.title}
              onMark={() => onMarkNext(next)}
              primary={upNext}
              wide
            />
          </div>
        ) : (
          <CardRest
            status={status}
            neutral={!!selection}
            className="max-sm:h-11"
          />
        )}
      </div>

      {/* Its column is kept when there is no menu, so the rest line up. */}
      <div className="relative z-10 max-sm:col-start-[-2] max-sm:row-start-1 max-sm:self-start">
        {skippable && (
          <SkipMenu
            title={item.title}
            label={`More actions for ${item.title}`}
            skipped={skipped}
            onSkip={onSkip}
            openRef={openMenu}
            className="size-8 rounded-[12px] bg-hover text-secondary hover:bg-selected sm:size-9"
          />
        )}
      </div>

      {selection?.checked && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-3 z-10 sm:top-1/2 sm:right-4 sm:-translate-y-1/2"
        >
          <PickTrash />
        </span>
      )}
    </article>
  );
}
