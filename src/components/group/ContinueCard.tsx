import { Button } from "@/components/ui/Button";
import { DoneIcon } from "@/components/ui/icons";
import { StatusMark } from "@/components/ui/StatusMark";
import { entryLabel, getLastWatched, progressWords } from "@/lib/entries";
import { getContinueFrom } from "@/lib/getContinueFrom";
import { typeLabel } from "@/lib/mediaTypes";
import type { Entry, MediaItem } from "@/types/media";

/**
 * The title you last made progress on that still has something left. With no
 * progress anywhere, the first one in the list.
 */
function currentTitle(members: MediaItem[]) {
  return members
    .filter((item) => getContinueFrom(item))
    .sort((a, b) => (b.progressAt ?? 0) - (a.progressAt ?? 0))[0];
}

/** Marks your next episode or chapter without opening the title. */
export function ContinueCard({
  members,
  groupName,
  onMark,
}: {
  members: MediaItem[];
  groupName: string;
  onMark: (item: MediaItem, entry: Entry) => void;
}) {
  const item = currentTitle(members);
  const next = item && getContinueFrom(item);

  if (!item || !next) {
    return (
      <section
        aria-label="Continue"
        className="flex items-center gap-3 rounded-lg bg-accent-soft p-4 font-medium"
      >
        <StatusMark status="done" />
        All caught up
      </section>
    );
  }

  const words = progressWords(item.type);
  const last = getLastWatched(item);
  const name = [
    typeLabel(item.type),
    item.tag,
    item.title !== groupName && item.title,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <section
      aria-label="Continue"
      aria-live="polite"
      className="flex flex-col gap-3 rounded-lg bg-accent-soft p-4 sm:flex-row sm:items-center"
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <StatusMark status="progress" />
        <div className="min-w-0">
          <h2 className="font-semibold">{name}</h2>
          <p className="text-caption text-secondary">
            {words.last}: {last ? entryLabel(item.type, last) : "Nothing yet"}
          </p>
          <p className="mt-1 font-medium">
            {words.resume} {entryLabel(item.type, next)}
          </p>
        </div>
      </div>
      <Button
        aria-label={`Mark ${words.done}: ${entryLabel(item.type, next)}`}
        onClick={() => onMark(item, next)}
      >
        <DoneIcon />
        Mark {words.done}
      </Button>
    </section>
  );
}
