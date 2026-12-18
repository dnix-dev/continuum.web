import { useRef } from "react";
import { CardActions } from "@/components/group/CardActions";
import {
  CardLink,
  CardProgress,
  CardStatusPill,
} from "@/components/group/cardParts";
import { PickMark } from "@/components/group/PickMarks";
import { CardRelation } from "@/components/group/Relations";
import { SkipMenu } from "@/components/group/SkipMenu";
import {
  DetailLine,
  dateOnly,
  titleFacts,
  TypeChip,
} from "@/components/group/titleParts";
import { Poster } from "@/components/media/Poster";
import { useLongPress } from "@/components/media/useLongPress";
import { CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { Relation } from "@/lib/collectionCheck";
import { ENTRY_STATUS_LABEL } from "@/lib/status";
import type { Entry, MediaItem } from "@/types/media";

/**
 * A title in a group as a card of the grid, every one built the same way: the
 * cover with its status on it, the name, the type, the progress, and the
 * buttons at the foot. The cover and the name open the title.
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
  // A film not started yet says when it was added, at the end of its type.
  const added =
    filmDate !== undefined && line && status === "new" ? line : undefined;

  return (
    <article
      {...longPress}
      aria-label={item.title}
      data-selected={selection?.checked || undefined}
      // Its states (hover, focus, pressed, picked) are in globals.css.
      className="title-card relative isolate flex w-full min-w-0 flex-1 flex-col rounded-[18px] bg-surface p-1.5 has-[[data-relation-open]]:z-30 max-[1024.98px]:select-none sm:rounded-[20px] sm:p-2 [@media(hover:none)]:select-none [@media(hover:none)]:[-webkit-touch-callout:none]"
    >
      <div className="relative">
        <button
          type="button"
          data-hold
          onClick={open}
          aria-label={`Open ${item.title}`}
          aria-pressed={selection ? selection.checked : undefined}
          // The card draws the focus ring for this and the name.
          className="relative isolate block aspect-2/3 w-full overflow-hidden rounded-[12px] bg-hover outline-none sm:rounded-[14px]"
        >
          <Poster
            id={item.id}
            title={item.title}
            src={item.posterUrl}
            className="title-card-art absolute inset-0 size-full"
          />
          <span className="absolute top-2 left-2 flex flex-col items-start gap-1.5">
            {rank !== undefined && (
              <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-accent px-1.5 text-[13px] font-bold text-on-accent tabular-nums shadow-(--shadow-deck-pill)">
                <span className="sr-only">Number </span>
                {rank}
              </span>
            )}
            {upNext && !selection && (
              <span className="inline-flex h-6 items-center rounded-full bg-accent px-2.5 text-[12px] font-bold text-on-accent shadow-(--shadow-deck-pill)">
                Next
              </span>
            )}
          </span>
          <span className="absolute bottom-2 left-2">
            <CardStatusPill status={status} neutral={!!selection} />
          </span>
        </button>
        {/* On the cover, beside its button and never inside it. */}
        {skippable && (
          <div className="absolute top-2 right-2 z-10">
            <SkipMenu
              title={item.title}
              label={`More actions for ${item.title}`}
              skipped={skipped}
              onSkip={onSkip}
              openRef={openMenu}
              className="title-card-menu size-8 rounded-full bg-(--pill-bg-solid) text-(--pill-ink-muted) shadow-(--shadow-deck-pill) hover:bg-accent hover:text-on-accent"
            />
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col px-1 pt-2.5 pb-1 sm:px-1.5 sm:pt-3 sm:pb-1.5">
        <h2 className="text-[14px] leading-5 font-bold sm:text-[15px]">
          <button
            type="button"
            data-hold
            onClick={open}
            aria-pressed={selection ? selection.checked : undefined}
            title={item.title}
            // Its `after` layer covers the card, so a click anywhere opens it;
            // only the controls sit above.
            className="block w-full cursor-pointer rounded-sm text-left outline-none after:absolute after:inset-0"
          >
            <span className="title-card-title block truncate">
              {item.title}
            </span>
          </button>
        </h2>
        <div className="mt-1.5 flex h-6 items-center gap-2">
          <TypeChip>{facts.type}</TypeChip>
          {item.year !== undefined && (
            <span className="text-[12.5px] text-muted">{item.year}</span>
          )}
          <span className="ml-auto flex min-w-0 items-center gap-2">
            {added && filmDate !== undefined && (
              <span className="truncate text-[12px] text-muted">
                {added.label} {dateOnly(filmDate)}
              </span>
            )}
            <CardLink item={item} facts={facts} />
          </span>
        </div>
        <CardProgress item={item} facts={facts} neutral={!!selection} />
        {!facts.film && line && (
          <DetailLine
            line={line}
            className="mt-2 truncate text-[12px] sm:text-[12.5px]"
          />
        )}
        {relation && <CardRelation relation={relation} onOpen={open} flat />}

        {/* Held to the foot, so the buttons line up along a row. */}
        <div className="relative z-10 mt-auto pt-3">
          {next ? (
            // Kept in place, unseen, while titles are picked.
            <div className={cn(selection && "invisible")} inert={!!selection}>
              <CardActions
                type={item.type}
                title={item.title}
                onMark={() => onMarkNext(next)}
                primary={upNext}
              />
            </div>
          ) : (
            <p className="flex h-10 items-center justify-center gap-2 rounded-[12px] bg-hover text-[14px] font-semibold text-muted [&_svg]:size-4">
              {status === "done" && (
                <span aria-hidden="true" className="flex text-(--success)">
                  <CheckIcon />
                </span>
              )}
              {status === "done" ? "Completed" : ENTRY_STATUS_LABEL[status]}
            </p>
          )}
        </div>
      </div>
      {selection && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3.5 right-3.5 z-20"
        >
          <PickMark picked={selection.checked} large />
        </span>
      )}
    </article>
  );
}
