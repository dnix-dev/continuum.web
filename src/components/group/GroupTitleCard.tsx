import { useRef } from "react";
import { SkipMenu } from "@/components/group/SkipMenu";
import { useLongPress } from "@/components/media/useLongPress";
import { MarkButton } from "@/components/media/MarkButton";
import { PickMark } from "@/components/group/PickMarks";
import {
  DetailLine,
  dateOnly,
  FOCUS,
  GroupStatusPill,
  LinkMark,
  NextTag,
  ProgressBar,
  titleFacts,
  type TitleFacts,
  TypeChip,
} from "@/components/group/titleParts";
import { CardRelation } from "@/components/group/Relations";
import { Poster } from "@/components/media/Poster";
import { cn } from "@/lib/cn";
import { progressWords } from "@/lib/entries";
import type { Relation } from "@/lib/collectionCheck";
import type { Entry, MediaItem } from "@/types/media";

/**
 * A title in a group as a card of the grid: the cover with its status on it,
 * then the name, type and progress, and the Mark button under the last of
 * them. The cover and the name open the title.
 */
export function GroupTitleCard({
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
  /** While titles are picked to leave the group: the card toggles instead. */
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
  const filmDate = facts.date;
  const hasDate = filmDate !== undefined && line !== undefined;
  // A film not started yet has its "Added" date beside the type; a watched
  // one's date goes under it.
  const dateBeside = hasDate && status === "new";
  const dateBelow = hasDate && !dateBeside;

  return (
    <article
      {...longPress}
      aria-label={item.title}
      className={cn(
        "group relative isolate flex w-full min-w-0 flex-1 flex-col has-[[data-relation-open]]:z-30 max-[1024.98px]:select-none [@media(hover:none)]:select-none [@media(hover:none)]:[-webkit-touch-callout:none]",
      )}
    >
      <div className="relative">
        <button
          type="button"
          data-hold
          onClick={open}
          aria-label={`Open ${item.title}`}
          aria-pressed={selection ? selection.checked : undefined}
          className={cn(
            "relative block aspect-2/3 w-full overflow-hidden rounded-md border-2 bg-hover transition-[translate,box-shadow,border-color] duration-150 ease-out group-hover:-translate-y-[3px] motion-reduce:transition-shadow motion-reduce:group-hover:translate-y-0",
            selection?.checked
              ? "-translate-y-[3px] border-pick shadow-(--shadow-media-danger)"
              : selection
                ? "border-transparent shadow-(--shadow-media) group-hover:border-pick group-hover:shadow-(--shadow-media-danger)"
                : "border-transparent shadow-(--shadow-media) group-hover:border-accent group-hover:shadow-(--shadow-media-hover)",
            FOCUS,
          )}
        >
          <Poster
            id={item.id}
            title={item.title}
            src={item.posterUrl}
            className="absolute inset-0 size-full"
          />
          {upNext && !selection && (
            <NextTag
              // The rank number has the corner; the tag moves across.
              className={
                rank === undefined
                  ? "absolute top-2.5 left-2.5"
                  : "absolute top-2.5 right-2.5"
              }
              neutral={!!selection}
            />
          )}
          {rank !== undefined && (
            <span className="absolute top-2.5 left-2.5 flex h-7 min-w-7 items-center justify-center rounded-full bg-accent px-1.5 text-[13px] font-bold text-on-accent tabular-nums shadow-(--shadow-media)">
              <span className="sr-only">Number </span>
              {rank}
            </span>
          )}
          <span className="absolute bottom-2.5 left-2.5">
            <GroupStatusPill status={status} onPoster neutral={!!selection} />
          </span>
        </button>
        {/* On the cover, beside its button and never inside it. */}
        {skippable && (
          <div className="absolute right-2.5 bottom-2.5 z-10">
            <SkipMenu
              title={item.title}
              skipped={skipped}
              onSkip={onSkip}
              openRef={openMenu}
              className="size-8 rounded-[11px] bg-(--pill-bg-solid) text-(--pill-ink) shadow-(--shadow-deck-pill) hover:bg-accent hover:text-on-accent"
            />
          </div>
        )}
      </div>

      <div className="min-w-0 pt-2.5">
        <h2 className="text-sm leading-5 font-bold min-[1024px]:text-[15px]">
          <button
            type="button"
            data-hold
            onClick={open}
            aria-pressed={selection ? selection.checked : undefined}
            title={item.title}
            // Its `after` layer covers the card, so a click anywhere opens it;
            // only the Mark button sits above.
            className={cn(
              "block w-full cursor-pointer rounded-sm text-left after:absolute after:inset-0",
              FOCUS,
            )}
          >
            <span className="line-clamp-2 [overflow-wrap:anywhere]">
              {item.title}
            </span>
          </button>
        </h2>
        {/* The type on the left and the progress on the right, on one line,
            finished or not. */}
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1.5">
          <span className="flex shrink-0 items-center gap-1.5">
            <TypeChip>{facts.type}</TypeChip>
            {item.year !== undefined && (
              <span className="text-[12px] text-muted">{item.year}</span>
            )}
            <LinkMark item={item} />
          </span>
          {facts.showProgress && (
            <Progress facts={facts} neutral={!!selection} />
          )}
          {dateBeside && line && (
            <span className="text-[12px] whitespace-nowrap text-muted">
              {line.label}{" "}
              <b className="font-semibold text-secondary">
                {dateOnly(filmDate)}
              </b>
            </span>
          )}
        </div>
        {dateBelow && line && (
          // A single date, under the type: date only, no time.
          <p className="mt-2 text-[12.5px] text-muted">
            {line.label}{" "}
            <b className="font-semibold text-secondary">{dateOnly(filmDate)}</b>
          </p>
        )}
        {line && !hasDate && (
          <DetailLine line={line} className="mt-2 truncate text-[12.5px]" />
        )}
        {relation && <CardRelation relation={relation} onOpen={open} />}
      </div>

      {next && !selection && (
        // Straight under the card's last line, however tall its neighbours are.
        <div className="relative z-10 pt-2.5">
          <MarkButton
            type={item.type}
            onMark={() => onMarkNext(next)}
            label={`Mark ${progressWords(item.type).done}: ${item.title}`}
            primary={upNext}
          />
        </div>
      )}
      {selection && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2.5 right-2.5 z-20"
        >
          <PickMark picked={selection.checked} large />
        </span>
      )}
    </article>
  );
}

/** "7 of 7" and "100%" on one line, the bar under them. */
function Progress({
  facts,
  neutral,
}: {
  facts: TitleFacts;
  neutral?: boolean;
}) {
  return (
    <div className="min-w-[96px] flex-1">
      <p className="flex justify-between gap-1 text-[12px] whitespace-nowrap text-muted">
        <span>
          <b className="text-primary">{facts.watched}</b> of {facts.total}
        </span>
        <b className="text-primary">{facts.pct}%</b>
      </p>
      <ProgressBar facts={facts} className="mt-0.5 w-full" neutral={neutral} />
    </div>
  );
}
