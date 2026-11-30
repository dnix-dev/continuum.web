import { Poster } from "@/components/media/Poster";
import { Badge } from "@/components/ui/Badge";
import { ChevronIcon } from "@/components/ui/icons";
import { StatusMark } from "@/components/ui/StatusMark";
import { entryLabel, isMovieType, progressWords } from "@/lib/entries";
import { getContinueFrom } from "@/lib/getContinueFrom";
import { typeLabel } from "@/lib/mediaTypes";
import { statusOf } from "@/lib/status";
import type { MediaItem } from "@/types/media";

function progress(item: MediaItem) {
  const done = item.entries.filter((entry) => entry.watched).length;
  const words = progressWords(item.type);
  if (isMovieType(item.type)) {
    return `${done} of ${item.entries.length} ${words.done}`;
  }
  const next = getContinueFrom(item);
  if (!next) return "All caught up";
  return done
    ? `${words.resume} ${entryLabel(item.type, next)}`
    : "Not started";
}

/** One title inside a group, with your place in it. */
export function GroupMember({
  item,
  groupName,
  onOpen,
}: {
  item: MediaItem;
  groupName: string;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex min-h-14 w-full items-center gap-3 rounded-md p-2 text-left transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-hover"
    >
      <Poster id={item.id} title={item.title} src={item.posterUrl} />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-2">
          <span className="font-medium">{typeLabel(item.type)}</span>
          {item.tag && <Badge>{item.tag}</Badge>}
        </span>
        {item.title !== groupName && (
          <span className="block truncate text-caption">{item.title}</span>
        )}
        <span className="mt-0.5 flex items-center gap-1.5 text-caption text-secondary">
          <StatusMark status={statusOf(item.entries)} size="sm" />
          <span className="min-w-0">{progress(item)}</span>
        </span>
      </span>
      <ChevronIcon />
    </button>
  );
}
