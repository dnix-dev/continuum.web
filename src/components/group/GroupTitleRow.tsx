import { MarkNextButton } from "@/components/media/ContinueFrom";
import { PickMark, PickStatus } from "@/components/group/PickMarks";
import { Poster } from "@/components/media/Poster";
import { StatusPill } from "@/components/ui/StatusPill";
import { cn } from "@/lib/cn";
import { entryParts, getLastWatched, progressWords } from "@/lib/entries";
import { getContinueFrom } from "@/lib/getContinueFrom";
import { typeLabel } from "@/lib/mediaTypes";
import { statusOf } from "@/lib/status";
import type { Entry, MediaItem } from "@/types/media";

/**
 * A title in a group as one compact row: the cover, the name, its type and what
 * is next, and the button that marks it. The row's name and cover open the title.
 */
export function GroupTitleRow({
  item,
  onOpen,
  onMarkNext,
  selection,
}: {
  item: MediaItem;
  onOpen: () => void;
  onMarkNext: (entry: Entry) => void;
  /** While titles are picked to leave the group: the row toggles instead. */
  selection?: { checked: boolean; onToggle: () => void };
}) {
  const open = selection ? selection.onToggle : onOpen;
  const next = getContinueFrom(item);
  const nextParts = next && entryParts(item.type, next);
  const last = getLastWatched(item);
  const lastParts = last && entryParts(item.type, last);
  const words = progressWords(item.type);
  const total = item.entries.length;
  const watched = item.entries.filter((entry) => entry.watched).length;
  const pct = total ? Math.round((watched / total) * 100) : 0;
  // A film has one thing to pick up, so no last-read line.
  const film = item.type === "movie";
  const detail = [typeLabel(item.type), item.tag].filter(Boolean).join(" · ");
  const focus = "outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";

  const ongoing = statusOf(item.entries) === "progress";
  // The bar with its numbers, shown on the detail line or below it.
  const progressBar = (
    <span className="flex min-w-0 items-center gap-2.5">
      <span
        role="progressbar"
        aria-label={`${watched} of ${total} ${words.done}`}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={watched}
        className="block h-[5px] w-24 shrink-0 overflow-hidden rounded-[3px] bg-border max-[479px]:w-16"
      >
        <span
          className="block h-full rounded-[3px] bg-accent"
          style={{ width: `${pct}%` }}
        />
      </span>
      <span className="text-[12.5px] font-semibold whitespace-nowrap text-primary">
        {watched} of {total} · {pct}%
      </span>
    </span>
  );

  return (
    <article
      aria-label={item.title}
      className="relative isolate flex items-center gap-3.5 rounded-[16px] border border-border bg-surface p-2.5 shadow-sm min-[720px]:p-3"
    >
      <button
        type="button"
        onClick={open}
        aria-label={`Open ${item.title}`}
        aria-pressed={selection ? selection.checked : undefined}
        className={cn(
          "h-16 w-11 shrink-0 rounded-[10px] min-[720px]:h-[72px] min-[720px]:w-12",
          focus,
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
      <div className="flex min-w-0 flex-1 flex-col">
        <button
          type="button"
          onClick={open}
          aria-pressed={selection ? selection.checked : undefined}
          title={item.title}
          // Its `after` layer covers the row, so a click anywhere opens it.
          className={cn(
            "block w-full cursor-pointer truncate rounded-sm text-left text-[15px] font-bold after:absolute after:inset-0 after:rounded-[16px]",
            focus,
          )}
        >
          {item.title}
        </button>
        {/* Ongoing: the bar sits after the type, on the same line. */}
        {ongoing ? (
          <p className="mt-0.5 flex min-w-0 items-center gap-2.5 text-[13px] text-secondary">
            <span className="truncate">{detail}</span>
            {total > 1 && (
              <>
                <span aria-hidden="true" className="text-muted">
                  ·
                </span>
                {progressBar}
              </>
            )}
          </p>
        ) : (
          <>
            <p className="mt-0.5 truncate text-[13px] text-secondary">
              {detail}
            </p>
            {total > 1 && <span className="mt-1.5 flex">{progressBar}</span>}
          </>
        )}
        {!film && lastParts && (
          <p className="mt-1 truncate text-[13px] text-muted">
            <span>{words.last}: </span>
            {lastParts.code}
          </p>
        )}
        {nextParts ? (
          <p className="mt-0.5 truncate text-[13px] text-muted">
            <span>Continue from: </span>
            {nextParts.code}
            {nextParts.name && ` · ${nextParts.name}`}
          </p>
        ) : null}
        {/* Phone and tablet: the mark sits under what is next, at its own width. */}
        {next && !selection && (
          <div className="relative z-10 mt-2 hidden max-[1023px]:block">
            <MarkNextButton
              item={item}
              onMarkNext={onMarkNext}
              className="h-10 min-h-0 rounded-[12px] px-3 py-0 text-sm leading-none font-semibold whitespace-nowrap [&_svg]:size-4"
            />
          </div>
        )}
      </div>
      {/* While picking, the words and buttons go: the status is an icon alone. */}
      {selection ? (
        <span className="relative z-10 mr-16 shrink-0">
          <PickStatus status={statusOf(item.entries)} />
        </span>
      ) : (
        <div className="relative z-10 flex shrink-0 items-center gap-2">
          <span className="max-[479px]:hidden">
            <StatusPill status={statusOf(item.entries)} />
          </span>
          {next ? (
            <span className="max-[1023px]:hidden">
              <MarkNextButton
                item={item}
                onMarkNext={onMarkNext}
                className="h-10 min-h-0 rounded-[12px] px-3 py-0 text-sm leading-none font-semibold whitespace-nowrap [&_svg]:size-4"
              />
            </span>
          ) : null}
        </div>
      )}
      {selection && (
        <span className="pointer-events-none absolute top-1/2 right-3 z-20 -translate-y-1/2">
          <PickMark picked={selection.checked} />
        </span>
      )}
    </article>
  );
}
