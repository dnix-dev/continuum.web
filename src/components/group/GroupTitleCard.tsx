import { MarkNextButton } from "@/components/media/ContinueFrom";
import { PickMark } from "@/components/group/PickMarks";
import {
  DetailLine,
  FOCUS,
  GroupStatusPill,
  MARK_BUTTON,
  NextTag,
  ProgressBar,
  titleFacts,
  type TitleFacts,
  TypeChip,
} from "@/components/group/titleParts";
import { Poster } from "@/components/media/Poster";
import { Marquee } from "@/components/ui/Marquee";
import { cn } from "@/lib/cn";
import type { Entry, MediaItem } from "@/types/media";

/**
 * A title in a group as a card of the grid: the cover with its status on it,
 * then the name, type and progress, and the Mark button along the bottom, so
 * the buttons share a line across a row of cards. The cover and the name open
 * the title.
 */
export function GroupTitleCard({
  item,
  upNext,
  onOpen,
  onMarkNext,
  selection,
}: {
  item: MediaItem;
  /** The first title in the group that is not done. */
  upNext: boolean;
  onOpen: () => void;
  onMarkNext: (entry: Entry) => void;
  /** While titles are picked to leave the group: the card toggles instead. */
  selection?: { checked: boolean; onToggle: () => void };
}) {
  const open = selection ? selection.onToggle : onOpen;
  const facts = titleFacts(item);
  const { status, line, next } = facts;
  const done = status === "done";

  return (
    <article
      aria-label={item.title}
      className={cn(
        "relative isolate flex h-full flex-col rounded-[20px] border p-2 transition-[border-color,box-shadow] duration-(--dur-fast) ease-(--ease) focus-within:border-(--accent-line) focus-within:shadow-(--shadow-entry-hover) hover:border-(--accent-line) hover:shadow-(--shadow-entry-hover) motion-reduce:transition-none min-[720px]:p-2.5",
        upNext ? "border-accent/25 bg-accent-soft" : "border-border bg-surface",
      )}
    >
      <button
        type="button"
        onClick={open}
        aria-label={`Open ${item.title}`}
        aria-pressed={selection ? selection.checked : undefined}
        className={cn(
          "relative block aspect-2/3 w-full rounded-[16px] shadow-(--shadow-poster-row)",
          FOCUS,
        )}
      >
        <Poster
          id={item.id}
          title={item.title}
          src={item.posterUrl}
          className="absolute inset-0 size-full rounded-[16px]"
        />
        {upNext && !selection && (
          <NextTag className="absolute top-2.5 left-2.5" />
        )}
        <span className="absolute bottom-2.5 left-2.5">
          <GroupStatusPill status={status} onPoster />
        </span>
      </button>

      <div className="px-1 pt-3 pb-0.5">
        <h2 className="text-sm leading-5 font-bold min-[1024px]:text-[15px]">
          <button
            type="button"
            onClick={open}
            aria-pressed={selection ? selection.checked : undefined}
            // Its `after` layer covers the card, so a click anywhere opens it;
            // only the Mark button sits above.
            className={cn(
              "block w-full cursor-pointer rounded-sm text-left after:absolute after:inset-0 after:rounded-[20px]",
              FOCUS,
            )}
          >
            <Marquee>{item.title}</Marquee>
          </button>
        </h2>
        {/* The type on the left and the progress on the right; a finished
            title's progress goes below the type instead. */}
        <div className="mt-1.5 flex items-center justify-between gap-2.5">
          <TypeChip>{facts.type}</TypeChip>
          {facts.showProgress && !done && <Progress facts={facts} />}
        </div>
        {facts.showProgress && done && (
          <div className="mt-2.5">
            <Progress facts={facts} />
          </div>
        )}
        {line && (
          <DetailLine line={line} marquee className="mt-2 text-[12.5px]" />
        )}
      </div>

      <div className="min-h-3 flex-1" />
      {next && !selection && (
        <div className="relative z-10 px-0.5">
          <MarkNextButton
            item={item}
            onMarkNext={onMarkNext}
            label={`Mark ${facts.words.done}: ${item.title}`}
            className={MARK_BUTTON}
          />
        </div>
      )}
      {selection && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-4 right-4 z-20"
        >
          <PickMark picked={selection.checked} large />
        </span>
      )}
    </article>
  );
}

/** "7 of 7" and "100%" on one line, the bar under them. */
function Progress({ facts }: { facts: TitleFacts }) {
  return (
    <div className="min-w-0 flex-1">
      <p className="flex justify-between gap-1 text-[12px] whitespace-nowrap text-muted">
        <span>
          <b className="text-primary">{facts.watched}</b> of {facts.total}
        </span>
        <b className="text-primary">{facts.pct}%</b>
      </p>
      <ProgressBar facts={facts} className="mt-1 w-full" />
    </div>
  );
}
