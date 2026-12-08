import { useState } from "react";
import { MarkNextButton } from "@/components/media/ContinueFrom";
import { ChevronDownIcon } from "@/components/ui/icons";
import { PickMark, PickStatus } from "@/components/group/PickMarks";
import { Poster } from "@/components/media/Poster";
import { Marquee } from "@/components/ui/Marquee";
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
  // Below 1024px the progress and last-read lines can be tucked away.
  const [shown, setShown] = useState(false);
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
  // A finished film has no mark, so no chevron.
  const doneFilm = film && !next;
  const tucked = !shown;
  // Tucked, the type sits beside the name, except on a finished entry: it stays under the name.
  const beside = tucked && statusOf(item.entries) !== "done";
  const tuck = tucked ? "max-[1024px]:hidden" : undefined;
  const detail = [typeLabel(item.type), item.tag].filter(Boolean).join(" · ");
  const continueText = nextParts && (
    <>
      <span>Continue from: </span>
      {nextParts.code}
      {nextParts.name && ` · ${nextParts.name}`}
    </>
  );
  const focus = "outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";

  const ongoing = statusOf(item.entries) === "progress";
  // The bar with its numbers, shown on the detail line or below it.
  const progressBar = (
    <span className="flex min-w-0 items-center gap-2.5">
      <span className="text-[12px] font-semibold whitespace-nowrap text-primary min-[720px]:text-[13px]">
        {watched} of {total}
      </span>
      <span
        role="progressbar"
        aria-label={`${watched} of ${total} ${words.done}`}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={watched}
        className="block h-[5px] w-24 shrink-0 overflow-hidden rounded-[3px] bg-border max-[480px]:w-16"
      >
        <span
          className="block h-full rounded-[3px] bg-accent"
          style={{ width: `${pct}%` }}
        />
      </span>
      <span className="text-[12px] font-semibold whitespace-nowrap text-primary min-[720px]:text-[13px]">
        {pct}%
      </span>
    </span>
  );

  return (
    <article
      aria-label={item.title}
      className="relative isolate flex items-center gap-3.5 rounded-[16px] border border-border bg-surface p-2.5 shadow-sm max-[1024px]:grid max-[1024px]:grid-cols-[auto_minmax(0,1fr)_auto] max-[1024px]:items-start max-[1024px]:gap-x-2 max-[1024px]:gap-y-0 min-[720px]:p-3"
    >
      <button
        type="button"
        onClick={open}
        aria-label={`Open ${item.title}`}
        aria-pressed={selection ? selection.checked : undefined}
        className={cn(
          "h-16 w-11 shrink-0 rounded-[10px] max-[1024px]:row-span-2 min-[720px]:h-[72px] min-[720px]:w-12",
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
      <div className="flex min-w-0 flex-1 flex-col max-[1024px]:col-start-2 max-[1024px]:row-start-1 max-[1024px]:pr-8">
        {/* With the progress tucked away, the type sits beside the name. */}
        <div
          className={cn(
            "flex min-w-0 flex-col",
            beside &&
              "max-[1024px]:flex-row max-[1024px]:items-baseline max-[1024px]:gap-1.5",
          )}
        >
          <button
            type="button"
            onClick={open}
            aria-pressed={selection ? selection.checked : undefined}
            title={item.title}
            // Its `after` layer covers the row, so a click anywhere opens it.
            className={cn(
              "block w-full cursor-pointer truncate rounded-sm text-left text-[13px] leading-4 font-bold after:absolute after:inset-0 after:rounded-[16px] min-[720px]:text-[15px] min-[720px]:leading-normal",
              // Beside the type, the name takes only the room it needs.
              beside &&
                "max-[1024px]:w-auto max-[1024px]:min-w-0 max-[1024px]:shrink",
              focus,
            )}
          >
            {item.title}
          </button>
          {/* Beside the name, with the progress tucked away: a separator between them. */}
          <span
            aria-hidden="true"
            className={cn(
              "hidden text-[13px] text-muted",
              beside && "max-[1024px]:inline",
            )}
          >
            ·
          </span>
          {/* Ongoing: the bar sits after the type, on the same line. */}
          {ongoing ? (
            <p
              className={cn(
                "mt-0.5 flex min-w-0 items-center gap-2.5 text-[12px] leading-4 text-secondary max-[1024px]:mt-0 min-[720px]:text-[13px] min-[720px]:leading-normal",
                beside &&
                  "max-[1024px]:mt-0 max-[1024px]:min-w-fit max-[1024px]:shrink-0",
              )}
            >
              <span className="truncate">{detail}</span>
              {total > 1 && (
                <span className={cn("flex min-w-0 items-center gap-2.5", tuck)}>
                  <span aria-hidden="true" className="text-muted">
                    ·
                  </span>
                  {progressBar}
                </span>
              )}
            </p>
          ) : (
            <>
              <p
                className={cn(
                  "mt-0 truncate text-[12px] leading-4 text-secondary min-[720px]:mt-0.5 min-[720px]:text-[13px] min-[720px]:leading-normal",
                  beside &&
                    "max-[1024px]:mt-0 max-[1024px]:min-w-fit max-[1024px]:shrink-0",
                )}
              >
                {detail}
              </p>
              {total > 1 && (
                <span className={cn("mt-1.5 flex", tuck)}>{progressBar}</span>
              )}
            </>
          )}
        </div>
        {!film && lastParts && (
          <p
            className={cn(
              "mt-0.5 text-[13px] text-muted",
              tuck,
              // With a Continue from line, the last-read sits on its line below 1024px.
              nextParts && "max-[1024px]:hidden",
            )}
          >
            <Marquee>
              <span>{words.last}: </span>
              {lastParts.code}
            </Marquee>
          </p>
        )}
        {nextParts ? (
          <>
            {/* Below 1024px a long line slides; on desktop it is cut short. */}
            <p
              className={cn(
                "pr-32 text-muted min-[1024px]:hidden",
                // Open, it matches the last-read line; closed, it is smaller. The gap above is the same either way.
                shown
                  ? "text-[12px] leading-4 min-[720px]:text-[13px]"
                  : "text-[11px] leading-4",
              )}
            >
              <Marquee>
                {continueText}
                {/* Open: the last read follows on the same line, after a separator. */}
                {shown && lastParts && !film && (
                  <>
                    <span
                      aria-hidden="true"
                      className="mx-2 inline-block h-3 w-px bg-border align-[-2px]"
                    />
                    <span>{words.last}: </span>
                    {lastParts.code}
                  </>
                )}
              </Marquee>
            </p>
            <p className="mt-0.5 hidden text-[13px] text-muted min-[1024px]:block">
              <Marquee>{continueText}</Marquee>
            </p>
          </>
        ) : null}
      </div>
      {/* While picking, the words and buttons go: the status is an icon alone. */}
      {selection ? (
        <span className="relative z-10 mr-16 shrink-0">
          <PickStatus status={statusOf(item.entries)} />
        </span>
      ) : (
        <div className="relative z-10 flex shrink-0 items-center gap-2 max-[1024px]:absolute max-[1024px]:top-2.5 max-[1024px]:right-2.5">
          <span className="max-[1024px]:hidden">
            <StatusPill status={statusOf(item.entries)} />
          </span>
          {/* Below 1024px: tucks the progress and the last-read line away. */}
          {!doneFilm && (
            <button
              type="button"
              aria-expanded={shown}
              aria-label={`${shown ? "Hide" : "Show"} progress: ${item.title}`}
              onClick={() => setShown(!shown)}
              className={cn(
                "inline-flex size-7 shrink-0 items-center justify-center rounded-[10px] bg-hover text-secondary transition-transform duration-(--dur-fast) ease-(--ease) outline-none hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none max-[1024px]:-translate-y-[3px] min-[1024px]:hidden [&_svg]:size-4",
                shown && "[&_svg]:rotate-180",
              )}
            >
              <ChevronDownIcon />
            </button>
          )}
          {next ? (
            <span className="max-[1024px]:hidden">
              <MarkNextButton
                item={item}
                onMarkNext={onMarkNext}
                className="h-10 min-h-0 rounded-[12px] px-3 py-0 text-sm leading-none font-semibold whitespace-nowrap [&_svg]:size-4"
              />
            </span>
          ) : null}
        </div>
      )}
      {/* Phone and tablet: a full-width row under the cover and text, its mark at the right edge. */}
      {(next || doneFilm) && !selection && (
        <div
          className={cn(
            "relative z-10 hidden items-end justify-between gap-2 max-[1024px]:col-span-2 max-[1024px]:col-start-2 max-[1024px]:row-start-2 max-[1024px]:flex",
            "max-[1024px]:-mt-1",
          )}
        >
          {next ? (
            <>
              <StatusPill status={statusOf(item.entries)} />
              <MarkNextButton
                item={item}
                onMarkNext={onMarkNext}
                className="ml-auto h-8 min-h-0 shrink-0 rounded-[12px] px-3 py-0 text-sm leading-none font-semibold whitespace-nowrap [&_svg]:size-4"
              />
            </>
          ) : (
            // A finished film: its badge at the bottom right, where the mark would be.
            <StatusPill status="done" />
          )}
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
