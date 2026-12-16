import { MarkButton } from "@/components/media/MarkButton";
import { Button } from "@/components/ui/Button";
import { DoneIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { duration } from "@/lib/titleInfo";
import { entryLabel, getLastWatched, progressWords } from "@/lib/entries";
import { getContinueFrom } from "@/lib/getContinueFrom";
import type { Entry, MediaItem } from "@/types/media";
import { Marquee } from "@/components/ui/Marquee";

/** Marks what's next; nothing when there is nothing left. */
export function MarkNextButton({
  item,
  onMarkNext,
  className,
  label,
  textClassName,
}: {
  item: MediaItem;
  onMarkNext: (entry: Entry) => void;
  className?: string;
  /** In place of the usual name for screen readers. */
  label?: string;
  /** For the words beside the tick, such as hiding them on a phone. */
  textClassName?: string;
}) {
  const next = getContinueFrom(item);
  if (!next) return null;
  const { done } = progressWords(item.type);

  return (
    <Button
      className={className}
      aria-label={label ?? `Mark ${done}: ${entryLabel(item.type, next)}`}
      onClick={() => onMarkNext(next)}
    >
      <DoneIcon />
      <span className={textClassName}>Mark {done}</span>
    </Button>
  );
}

/** One tile of the row: a small label over the entry. */
function Tile({
  label,
  value,
  muted,
  next,
}: {
  label: string;
  value: string;
  /** Nothing to say yet ("Nothing yet", "All caught up"). */
  muted?: boolean;
  /** The next step, the one tile in the accent colour. */
  next?: boolean;
}) {
  return (
    <div
      className={cn(
        "min-w-0 rounded-[14px] px-3.5 py-[9px]",
        next
          ? "bg-accent-soft text-accent-hover ring-1 ring-accent/25 ring-inset"
          : "bg-hover",
      )}
    >
      <dt
        className={cn(
          "min-w-0 text-[9px] font-bold tracking-[0.05em] uppercase min-[720px]:text-[10.5px]",
          !next && "text-muted",
        )}
      >
        <Marquee>{label}</Marquee>
      </dt>
      <dd
        title={value}
        className={cn(
          "mt-0.5 min-w-0 text-[13px] leading-snug min-[720px]:text-[15px]",
          muted ? "font-medium text-muted" : "font-bold",
          !next && !muted && "text-primary",
        )}
      >
        <Marquee>{value}</Marquee>
      </dd>
    </div>
  );
}

/**
 * Under the top of a title: what you last did, what is next in the accent
 * colour, and the button that marks it (under them on a phone).
 */
export function ContinueFrom({
  item,
  onMarkNext,
}: {
  item: MediaItem;
  onMarkNext: (entry: Entry) => void;
}) {
  const last = getLastWatched(item);
  const next = getContinueFrom(item);
  const words = progressWords(item.type);

  return (
    <div
      data-tour="title-next"
      className="flex flex-col gap-2 min-[720px]:flex-row min-[720px]:items-center"
    >
      <dl
        aria-live="polite"
        className="grid min-w-0 flex-1 grid-cols-1 gap-2 min-[360px]:grid-cols-2"
      >
        <Tile
          label={words.last}
          value={last ? entryLabel(item.type, last) : "Nothing yet"}
          muted={!last}
        />
        <Tile
          next={Boolean(next)}
          label={words.resume}
          value={
            next
              ? entryLabel(item.type, next) +
                (next.position ? ` at ${duration(next.position)}` : "")
              : item.skipped
                ? "Skipped"
                : "All caught up"
          }
          muted={!next}
        />
      </dl>
      {next && (
        <MarkButton
          key={item.id}
          type={item.type}
          onMark={() => onMarkNext(next)}
          primary
          size="tile"
          label={`Mark ${words.done}: ${entryLabel(item.type, next)}`}
          className="shrink-0 min-[720px]:w-[200px]"
        />
      )}
    </div>
  );
}
