import { PickMark } from "@/components/group/PickMarks";
import { ChevronDownIcon } from "@/components/ui/icons";
import { Marquee } from "@/components/ui/Marquee";
import { cn } from "@/lib/cn";
import { MediaCard, toCardStatus } from "@/components/ui/media-card";
import {
  entryLabel,
  entryParts,
  getLastWatched,
  progressWords,
} from "@/lib/entries";
import { MarkNextButton } from "@/components/media/ContinueFrom";
import { getContinueFrom } from "@/lib/getContinueFrom";
import { typeLabel } from "@/lib/mediaTypes";
import { statusOf } from "@/lib/status";
import { viewToHash } from "@/lib/viewUrl";
import type { Entry, MediaItem } from "@/types/media";

/**
 * A title in a group as a poster tile, the same as the library's grid: the cover,
 * then its name, type and year, as the library shows them. The ⋯ menu marks what is next. While titles
 * are picked to leave the group, the tile toggles and shows the pick mark.
 */
export function GroupTitleTile({
  item,
  onOpen,
  onMarkNext,
  selection,
  expanded,
  onExpandedChange,
  from,
}: {
  item: MediaItem;
  onOpen: () => void;
  /** The group the title is opened from; the back link returns there. */
  from: string;
  onMarkNext: (entry: Entry) => void;
  /** While titles are picked to leave the group. */
  selection?: { checked: boolean; onToggle: () => void };
  /** Whether the details are open: one choice for every tile on the page. */
  expanded: boolean;
  onExpandedChange: (next: boolean) => void;
}) {
  const more = expanded;
  const next = getContinueFrom(item);
  const last = getLastWatched(item);
  const lastParts = last && entryParts(item.type, last);
  const nextParts = next && entryParts(item.type, next);
  const words = progressWords(item.type);
  const total = item.entries.length;
  const watched = item.entries.filter((entry) => entry.watched).length;
  const pct = total ? Math.round((watched / total) * 100) : 0;
  // A film has one thing to pick up, so no last-read line.
  const film = item.type === "movie";
  // Ongoing titles get the mark as a button under the tile; the rest keep it in the menu.
  const ongoing = statusOf(item.entries) === "progress" && Boolean(next);
  // The last-read and next lines are tucked away until the chevron asks for them.
  const hasDetails = Boolean((!film && lastParts) || nextParts);

  // Beside the meta line, inside the link: its click must not open the title.
  const chevron = (
    <button
      type="button"
      aria-expanded={more}
      aria-label={`${more ? "Show less" : "Show more"}: ${item.title}`}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onExpandedChange(!more);
      }}
      className={cn(
        "absolute top-1/2 right-0 inline-flex size-7 -translate-y-[calc(50%+10px)] items-center justify-center rounded-[10px] bg-hover text-secondary transition-[transform,background-color] duration-(--dur-fast) ease-(--ease) outline-none hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none [&_svg]:size-4",
        more && "[&_svg]:rotate-180",
      )}
    >
      <ChevronDownIcon />
    </button>
  );

  return (
    <div className="relative min-w-0">
      <MediaCard
        href={viewToHash({ name: "media", id: item.id, from })}
        onOpen={selection ? selection.onToggle : onOpen}
        title={item.title}
        meta={[typeLabel(item.type), item.year].filter(Boolean).join(" · ")}
        coverUrl={item.posterUrl}
        type={item.type}
        status={toCardStatus(statusOf(item.entries))}
        picked={selection?.checked}
        metaAction={hasDetails ? chevron : undefined}
        compactMeta
        marqueeTitle
        details={
          more ? (
            <span className="mt-2 block space-y-0.5 text-[12px] leading-4 text-secondary max-[1024px]:mt-0">
              {total > 1 && (
                <span className="mt-1.5 flex items-center gap-2">
                  <span className="text-[12px] font-semibold whitespace-nowrap text-primary">
                    {watched} of {total}
                  </span>
                  <span
                    role="progressbar"
                    aria-label={`${watched} of ${total} ${words.done}`}
                    aria-valuemin={0}
                    aria-valuemax={total}
                    aria-valuenow={watched}
                    className="h-[5px] min-w-0 flex-1 overflow-hidden rounded-[3px] bg-border"
                  >
                    <span
                      className="block h-full rounded-[3px] bg-accent"
                      style={{ width: `${pct}%` }}
                    />
                  </span>
                  <span className="text-[12px] font-semibold whitespace-nowrap text-primary">
                    {pct}%
                  </span>
                </span>
              )}
            </span>
          ) : undefined
        }
        actions={
          !selection && next && !ongoing
            ? [
                {
                  label: `Mark ${progressWords(item.type).done}: ${entryLabel(item.type, next)}`,
                  onSelect: () => onMarkNext(next),
                },
              ]
            : undefined
        }
      />
      {!selection && ongoing && (
        <div className="mt-0">
          {/* Always shown: what to pick up, before the button marks it. */}
          {/* Opened by the chevron: where it was left, just above what is next. */}
          {more && !film && lastParts && (
            <p className="text-[12px] leading-[14px] text-secondary">
              <Marquee>
                <span className="text-muted">{words.last}: </span>
                {lastParts.code}
              </Marquee>
            </p>
          )}
          {nextParts && (
            <p className="mb-1 text-[12px] leading-[14px] text-secondary">
              <Marquee>
                <span className="text-muted">Continue from: </span>
                {nextParts.code}
              </Marquee>
            </p>
          )}
          <MarkNextButton
            item={item}
            onMarkNext={onMarkNext}
            className="h-9 min-h-0 w-full rounded-[12px] px-3.5 py-0 text-sm leading-none font-semibold whitespace-nowrap [&_svg]:size-4"
          />
        </div>
      )}
      {selection && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2 right-2 z-20"
        >
          <PickMark picked={selection.checked} large />
        </span>
      )}
    </div>
  );
}
