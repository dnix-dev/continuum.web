import { Poster } from "@/components/media/Poster";
import { StatusMark } from "@/components/ui/StatusMark";
import { cn } from "@/lib/cn";
import { STATUS_LABEL, type Status } from "@/lib/status";

/** One title as a poster with its name below, for the grid layout. */
export function LibraryPosterCard({
  posterId,
  posterUrl,
  title,
  detail,
  tooltip,
  status,
  onSelect,
}: {
  posterId: string;
  posterUrl?: string;
  title: string;
  /** The small line under the name. */
  detail: string;
  /** The whole of it, for a hover; the detail itself if none. */
  tooltip?: string;
  status: Status;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      title={`${title} (${tooltip ?? detail})`}
      className={cn(
        "group flex w-full flex-col gap-2 rounded-md p-1.5 text-left transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-hover",
      )}
    >
      <span className="relative block">
        <Poster
          id={posterId}
          title={title}
          src={posterUrl}
          className="w-full rounded-md text-title"
        />
        {/* On a solid disc, so it can be told from any artwork behind it. */}
        <span className="absolute top-1.5 right-1.5 rounded-full bg-surface p-0.5 shadow-sm">
          <StatusMark status={status} size="md" expand />
        </span>
        <span className="sr-only">{STATUS_LABEL[status]}</span>
      </span>
      <span className="min-w-0">
        <span className="block truncate text-body font-medium">{title}</span>
        <span className="block truncate text-caption text-secondary">
          {detail}
        </span>
      </span>
    </button>
  );
}
