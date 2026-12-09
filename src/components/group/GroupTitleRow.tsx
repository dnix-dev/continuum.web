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
  TypeChip,
} from "@/components/group/titleParts";
import { Poster } from "@/components/media/Poster";
import { cn } from "@/lib/cn";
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
  selection,
}: {
  item: MediaItem;
  /** The first title in the group that is not done. */
  upNext: boolean;
  onOpen: () => void;
  onMarkNext: (entry: Entry) => void;
  /** While titles are picked to leave the group: the row toggles instead. */
  selection?: { checked: boolean; onToggle: () => void };
}) {
  const open = selection ? selection.onToggle : onOpen;
  const facts = titleFacts(item);
  const { status, line, next } = facts;

  return (
    <article
      aria-label={item.title}
      className={cn(
        "relative isolate grid items-center gap-x-3 gap-y-3 rounded-[20px] border p-3 transition-[border-color,box-shadow] duration-(--dur-fast) ease-(--ease) focus-within:border-(--accent-line) focus-within:shadow-(--shadow-entry-hover) hover:border-(--accent-line) hover:shadow-(--shadow-entry-hover) motion-reduce:transition-none",
        // Mobile: cover | text, then the footer across. A pick mark adds a column.
        selection
          ? "grid-cols-[auto_48px_minmax(0,1fr)]"
          : "grid-cols-[48px_minmax(0,1fr)]",
        // Tablet and desktop: cover | text | status | button.
        selection
          ? "min-[720px]:grid-cols-[auto_52px_minmax(0,1fr)_116px_156px] min-[1024px]:grid-cols-[auto_52px_minmax(0,1fr)_124px_170px]"
          : "min-[720px]:grid-cols-[52px_minmax(0,1fr)_116px_156px] min-[1024px]:grid-cols-[52px_minmax(0,1fr)_124px_170px]",
        "min-[720px]:min-h-[100px] min-[720px]:gap-x-3.5 min-[720px]:gap-y-0 min-[720px]:py-3 min-[720px]:pr-4 min-[720px]:pl-3 min-[1024px]:gap-x-4",
        upNext ? "border-accent/25 bg-accent-soft" : "border-border bg-surface",
      )}
    >
      {selection && (
        <span aria-hidden="true" className="pointer-events-none relative z-10">
          <PickMark picked={selection.checked} />
        </span>
      )}
      <button
        type="button"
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
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <button
            type="button"
            onClick={open}
            aria-pressed={selection ? selection.checked : undefined}
            title={item.title}
            // Its `after` layer covers the row, so a click anywhere opens it.
            className={cn(
              "min-w-0 cursor-pointer rounded-sm text-left text-[15.5px] leading-[21px] font-bold after:absolute after:inset-0 after:rounded-[20px] min-[720px]:truncate min-[1024px]:text-base",
              FOCUS,
            )}
          >
            {item.title}
          </button>
          {upNext && <NextTag />}
        </div>
        <div className="mt-[5px] flex flex-wrap items-center gap-2 text-[13.5px] text-muted">
          <TypeChip>{facts.type}</TypeChip>
          {facts.film && line && (
            <span>
              {line.label} {line.value}
            </span>
          )}
        </div>
        {facts.showProgress && (
          <p className="mt-[7px] flex items-center gap-2 text-[13px] text-muted">
            <b className="text-primary">{facts.watched}</b>
            <span>of {facts.total}</span>
            <ProgressBar facts={facts} className="w-24 min-[720px]:w-[120px]" />
            <b className="text-primary">{facts.pct}%</b>
          </p>
        )}
        {!facts.film && line && (
          <DetailLine line={line} className="mt-[5px] truncate text-[13px]" />
        )}
      </div>

      {/* Under 720px a footer across the row; from there, two columns. */}
      <div
        className={cn(
          "relative z-10 flex items-center gap-2.5 border-t pt-3 min-[720px]:contents",
          selection ? "col-span-3" : "col-span-2",
          upNext ? "border-accent/25" : "border-border",
        )}
      >
        <div className="min-[720px]:justify-self-start">
          <GroupStatusPill status={status} />
        </div>
        {next && !selection && (
          <div className="min-w-0 flex-1 min-[720px]:flex-none">
            <MarkNextButton
              item={item}
              onMarkNext={onMarkNext}
              label={`Mark ${facts.words.done}: ${item.title}`}
              className={MARK_BUTTON}
            />
          </div>
        )}
      </div>
    </article>
  );
}
