import { Poster } from "@/components/media/Poster";
import { StatusMark } from "@/components/ui/StatusMark";
import { STATUS_LABEL, type Status } from "@/lib/status";
import { cn } from "@/lib/cn";

/** A sidebar row: one title, or a whole group. */
export function LibraryItem({
  posterId,
  posterUrl,
  title,
  detail,
  status,
  active,
  collapsed,
  onSelect,
}: {
  posterId: string;
  posterUrl?: string;
  title: string;
  detail: string;
  status: Status;
  active: boolean;
  collapsed: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={
        collapsed ? `${title}, ${detail}, ${STATUS_LABEL[status]}` : undefined
      }
      aria-current={active ? "page" : undefined}
      title={`${title} (${detail})`}
      className={cn(
        "flex items-center text-left transition-colors duration-(--dur-fast) ease-(--ease)",
        // The icon strip shows only a round thumbnail.
        collapsed
          ? "mx-auto size-11 justify-center rounded-full"
          : "min-h-14 w-full gap-3 rounded-md p-1.5",
        active ? "bg-accent-soft" : "hover:bg-hover",
      )}
    >
      <Poster
        id={posterId}
        title={title}
        src={posterUrl}
        className={collapsed ? "aspect-square size-9 rounded-full" : undefined}
      />
      {!collapsed && (
        <span className="min-w-0 flex-1">
          <span className="block truncate text-body font-medium">{title}</span>
          <span className="block truncate text-caption text-secondary">
            {detail}
          </span>
        </span>
      )}
      {!collapsed && (
        <>
          <StatusMark status={status} size="sm" />
          <span className="sr-only">{STATUS_LABEL[status]}</span>
        </>
      )}
    </button>
  );
}
