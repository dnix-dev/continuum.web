import { Button } from "@/components/ui/Button";
import { DoneIcon } from "@/components/ui/icons";
import { StatusMark } from "@/components/ui/StatusMark";
import { cn } from "@/lib/cn";
import { duration } from "@/lib/titleInfo";
import { entryLabel, getLastWatched, progressWords } from "@/lib/entries";
import { getContinueFrom } from "@/lib/getContinueFrom";
import type { Status } from "@/lib/status";
import type { Entry, MediaItem } from "@/types/media";

function Summary({
  label,
  value,
  status,
  truncate,
}: {
  label: string;
  value: string;
  status: Status;
  truncate?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-1 items-start gap-3">
      <StatusMark status={status} />
      <div className="min-w-0">
        <dt
          className={cn("text-caption text-secondary", truncate && "truncate")}
        >
          {label}
        </dt>
        <dd
          className={cn("font-medium", truncate ? "truncate" : "break-words")}
        >
          {value}
        </dd>
      </div>
    </div>
  );
}

/** "Last watched" and "Continue watching from". */
export function ProgressSummaries({
  item,
  truncate,
  className,
}: {
  item: MediaItem;
  /** One line each, for cards that must keep their height. */
  truncate?: boolean;
  className?: string;
}) {
  const last = getLastWatched(item);
  const next = getContinueFrom(item);
  const words = progressWords(item.type);

  return (
    <dl
      aria-live="polite"
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      <Summary
        label={words.last}
        status={last ? "done" : "new"}
        value={last ? entryLabel(item.type, last) : "Nothing yet"}
        truncate={truncate}
      />
      <Summary
        label={words.resume}
        status={next ? "progress" : "done"}
        value={
          next
            ? entryLabel(item.type, next) +
              (next.position ? ` at ${duration(next.position)}` : "")
            : "All caught up"
        }
        truncate={truncate}
      />
    </dl>
  );
}

/** Marks what's next; nothing when there is nothing left. */
export function MarkNextButton({
  item,
  onMarkNext,
  className,
}: {
  item: MediaItem;
  onMarkNext: (entry: Entry) => void;
  className?: string;
}) {
  const next = getContinueFrom(item);
  if (!next) return null;
  const { done } = progressWords(item.type);

  return (
    <Button
      className={className}
      aria-label={`Mark ${done}: ${entryLabel(item.type, next)}`}
      onClick={() => onMarkNext(next)}
    >
      <DoneIcon />
      Mark {done}
    </Button>
  );
}

/** The strip at the top of a title. */
export function ContinueFrom({
  item,
  onMarkNext,
}: {
  item: MediaItem;
  onMarkNext: (entry: Entry) => void;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-lg bg-accent-soft p-4 sm:flex-row sm:items-center sm:gap-6">
      <ProgressSummaries item={item} className="flex-1 sm:flex-row sm:gap-6" />
      <MarkNextButton item={item} onMarkNext={onMarkNext} />
    </div>
  );
}
