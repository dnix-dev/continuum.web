import { PickMark, PickStatus } from "@/components/group/PickMarks";
import { StatusPill } from "@/components/ui/StatusPill";
import { DoneBadge } from "@/components/group/DoneBadge";
import { MarkNextButton } from "@/components/media/ContinueFrom";
import { Poster } from "@/components/media/Poster";
import { Marquee } from "@/components/ui/Marquee";
import { cn } from "@/lib/cn";
import {
  entryParts,
  formatWhen,
  getLastWatched,
  progressWords,
  watchedWhen,
} from "@/lib/entries";
import { getContinueFrom } from "@/lib/getContinueFrom";
import { typeLabel } from "@/lib/mediaTypes";
import { statusOf } from "@/lib/status";
import { duration } from "@/lib/titleInfo";
import type { Entry, MediaItem } from "@/types/media";

/** One tile: a small label, the code of the entry, and its name if it has one. */
function Tile({
  label,
  value,
  sub,
  muted,
  next,
}: {
  /** Left out when the value says it all. */
  label?: React.ReactNode;
  value: string;
  sub?: string;
  /** Nothing to say yet ("Nothing yet", "All caught up"). */
  muted?: boolean;
  /** The next step, the one tile in the accent colour. */
  next?: boolean;
}) {
  return (
    <div
      className={cn(
        "min-w-0 rounded-[12px] px-2.5 py-1.5 min-[720px]:px-3 min-[720px]:py-2",
        next
          ? "bg-accent-soft text-accent-hover ring-1 ring-accent/25 ring-inset"
          : "bg-hover",
      )}
    >
      {label && (
        <dt
          className={cn(
            "truncate text-[10.5px] leading-[14px] font-bold tracking-[0.05em] uppercase",
            next ? "" : "text-muted",
          )}
        >
          {label}
        </dt>
      )}
      <dd
        title={sub ? `${value} ${sub}` : value}
        className={cn(
          "mt-0.5 text-[15px] leading-5",
          muted ? "font-medium text-muted" : "font-bold",
          !next && !muted && "text-primary",
        )}
      >
        <Marquee>{value}</Marquee>
      </dd>
      {sub && (
        <p
          className={cn(
            "text-xs leading-4",
            next ? "opacity-75" : "text-secondary",
          )}
        >
          <Marquee>{sub}</Marquee>
        </p>
      )}
    </div>
  );
}

/**
 * A title in a group: cover, name, type and status, what you last did and what
 * is next, and the one button that marks it, with how far along it is. The
 * cover is as tall as the details beside it. The cover and the name open the
 * title. On a phone the button runs under it all, the full width of the card.
 */
export function GroupTitleCard({
  item,
  onOpen,
  onMarkNext,
  selection,
}: {
  item: MediaItem;
  onOpen: () => void;
  onMarkNext: (entry: Entry) => void;
  /** While titles are picked to leave the group: a checkbox, and the card toggles. */
  selection?: { checked: boolean; onToggle: () => void };
}) {
  const open = selection ? selection.onToggle : onOpen;
  const last = getLastWatched(item);
  const next = getContinueFrom(item);
  const words = progressWords(item.type);
  const detail = [typeLabel(item.type), item.tag].filter(Boolean).join(" · ");
  const total = item.entries.length;
  const watched = item.entries.filter((entry) => entry.watched).length;
  // A movie, short film or special: one film, so no list to say what was last.
  const film = item.type === "movie";
  // Where a film was stopped, if it was: the time it shows as its value.
  const stopped = film && next?.position ? duration(next.position) : undefined;
  const watchedFilm = film
    ? item.entries.find((entry) => entry.watched)
    : undefined;
  const lastParts = last && entryParts(item.type, last);
  const nextParts = next && entryParts(item.type, next);
  const focus = "outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";
  const done = statusOf(item.entries) === "done";
  return (
    <article
      aria-label={item.title}
      // Phone: cover and details, then the button. From 720px the cover's
      // height sets the card's, and button and progress share the last row.
      className={cn(
        "relative isolate grid h-full grid-cols-[100px_minmax(0,1fr)] grid-rows-[1fr_auto_auto] gap-x-3.5 gap-y-3 rounded-[20px] bg-surface p-3.5 shadow-sm transition-shadow duration-(--dur-fast) ease-(--ease) hover:shadow-md motion-reduce:transition-none min-[720px]:grid-cols-[130px_minmax(0,1fr)_auto] min-[720px]:grid-rows-[1fr_auto] min-[720px]:gap-x-4 min-[720px]:p-4",
        selection?.checked ? "border border-accent" : "border border-border",
      )}
    >
      <button
        type="button"
        onClick={open}
        aria-label={`Open ${item.title}`}
        aria-pressed={selection ? selection.checked : undefined}
        className={cn(
          "row-span-2 min-h-[150px] w-[100px] self-stretch rounded-[14px] min-[720px]:h-[195px] min-[720px]:min-h-0 min-[720px]:w-[130px] min-[720px]:self-start",
          focus,
        )}
      >
        <Poster
          id={item.id}
          title={item.title}
          src={item.posterUrl}
          eager
          className="aspect-auto size-full rounded-[14px]"
        />
      </button>
      <div className="col-start-2 flex min-w-0 flex-col min-[720px]:col-span-2">
        <h2
          className={cn(
            "text-[17px] leading-[22px] font-bold",
            // Room for the pick mark, so a long title stops short of it.
            selection && (selection.checked ? "pr-24" : "pr-10"),
          )}
        >
          <button
            type="button"
            onClick={open}
            aria-pressed={selection ? selection.checked : undefined}
            title={item.title}
            // Its `after` layer covers the whole card, so a click anywhere opens
            // the title; only the Mark button sits above it.
            className={cn(
              "block w-full cursor-pointer truncate rounded-sm text-left after:absolute after:inset-0 after:rounded-[20px]",
              focus,
            )}
          >
            {item.title}
          </button>
        </h2>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span className="text-[13px] text-secondary">{detail}</span>
          {/* While picking, the status is an icon alone, as on the episode rows. */}
          {selection ? (
            <PickStatus status={statusOf(item.entries)} />
          ) : (
            // A finished title says so in its mark slot, not under the title.
            statusOf(item.entries) !== "done" && (
              <StatusPill status={statusOf(item.entries)} />
            )
          )}
        </div>
        {/* A movie has one thing to pick up: no "last watched", and its
            stopping point, when it has one, is the value. */}
        {
          <dl
            className={cn(
              "mt-2.5 grid gap-1.5 min-[720px]:mt-3 min-[720px]:gap-2",
              !film && "min-[720px]:grid-cols-2",
            )}
          >
            {!film && (
              <Tile
                label={words.last}
                value={lastParts ? lastParts.code : "Nothing yet"}
                sub={lastParts?.name}
                muted={!lastParts}
              />
            )}
            {/* A finished movie shows when it was finished, in place of "Continue". */}
            {watchedFilm ? (
              <Tile
                label={words.Done}
                value={watchedWhen(watchedFilm) ?? "Date not recorded"}
              />
            ) : film && statusOf(item.entries) === "new" ? (
              // An unstarted film: when it was added, in the plain tile.
              <Tile
                label="Added on"
                value={
                  item.addedAt ? formatWhen(item.addedAt) : "Date not recorded"
                }
              />
            ) : (
              <Tile
                next={Boolean(nextParts)}
                label={
                  <>
                    Continue
                    <span className="max-[720px]:hidden"> from</span>
                  </>
                }
                value={
                  nextParts ? (stopped ?? nextParts.code) : "All caught up"
                }
                sub={
                  nextParts && !film
                    ? (nextParts.name ??
                      (next?.position
                        ? `at ${duration(next.position)}`
                        : undefined))
                    : undefined
                }
                muted={!nextParts}
              />
            )}
          </dl>
        }
      </div>
      {total > 1 && (
        <div
          className={cn(
            "col-start-2 row-start-2 min-w-0 self-end min-[720px]:pb-1",
            done ? "min-[720px]:col-start-3" : "min-[720px]:col-start-2",
          )}
        >
          <div className="mb-[5px] flex justify-between text-xs font-semibold whitespace-nowrap text-secondary">
            <span>
              <b className="text-primary">{watched}</b> of {total}
            </span>
            <span>{Math.round((watched / total) * 100)}%</span>
          </div>
          <div
            role="progressbar"
            aria-label={`${watched} of ${total} ${words.done}`}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={watched}
            className="h-[5px] overflow-hidden rounded-[3px] bg-border"
          >
            <div
              className="h-full rounded-[3px] bg-accent"
              style={{ width: `${(watched / total) * 100}%` }}
            />
          </div>
        </div>
      )}
      {/* While picking titles to leave the group, the card is one big toggle. */}
      {!selection && (next || statusOf(item.entries) === "done") && (
        <div
          className={cn(
            "relative z-10 col-span-2 row-start-3 flex flex-col items-start gap-2 min-[720px]:col-span-1 min-[720px]:row-start-2 min-[720px]:self-end",
            // A finished title: its badge sits beside the poster, the progress after it.
            done ? "min-[720px]:col-start-2" : "min-[720px]:col-start-3",
          )}
        >
          {next ? (
            <MarkNextButton
              item={item}
              onMarkNext={onMarkNext}
              className="h-[46px] min-h-0 w-full rounded-[12px] px-4 py-0 text-sm leading-none font-semibold whitespace-nowrap min-[720px]:h-10 min-[720px]:w-auto [&_svg]:size-4"
            />
          ) : (
            <DoneBadge />
          )}
        </div>
      )}
      {selection && (
        <span className="pointer-events-none absolute top-3 right-3 z-20">
          <PickMark picked={selection.checked} large />
        </span>
      )}
    </article>
  );
}
