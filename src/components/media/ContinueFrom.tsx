import { Button } from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/icons";
import { entryLabel, getLastWatched, progressWords } from "@/lib/entries";
import { getContinueFrom } from "@/lib/getContinueFrom";
import type { Entry, MediaItem } from "@/types/media";

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 flex-1">
      <dt className="text-caption text-secondary">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}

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
    <div className="flex flex-col gap-3 rounded-lg bg-accent-soft p-4 sm:flex-row sm:items-center sm:gap-6">
      <dl
        aria-live="polite"
        className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:gap-6"
      >
        <Summary
          label={words.last}
          value={last ? entryLabel(item.type, last) : "Nothing yet"}
        />
        <Summary
          label="Continue from"
          value={next ? entryLabel(item.type, next) : "All caught up"}
        />
      </dl>
      {next && (
        <Button
          aria-label={`Mark ${words.done}: ${entryLabel(item.type, next)}`}
          onClick={() => onMarkNext(next)}
        >
          <CheckIcon />
          Mark {words.done}
        </Button>
      )}
    </div>
  );
}
