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
  status,
  onSelect,
}: {
  posterId: string;
  posterUrl?: string;
  title: string;
  detail: string;
  status: Status;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      title={`${title} (${detail})`}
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
        <StatusMark
          status={status}
          size="sm"
          className="absolute top-2 right-2 shadow-sm"
        />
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
