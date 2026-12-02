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
  round = true,
  onSelect,
}: {
  posterId: string;
  posterUrl?: string;
  title: string;
  detail: string;
  status: Status;
  active: boolean;
  collapsed: boolean;
  /**
   * A round thumbnail in a pill, as the sidebar has it. Without, it is the
   * poster in its own shape, in a rounded row, as in the page lists.
   */
  round?: boolean;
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
        // One row in both states, with the thumbnail fixed to the left, so it
        // stays exactly where it is as the sidebar opens and closes. The strip
        // is just this row with the words clipped.
        "group/row flex min-h-14 w-full items-center gap-3 py-1.5 text-left transition-colors duration-(--dur-fast) ease-(--ease)",
        round ? "rounded-full pr-3.5 pl-1.5" : "rounded-md px-1.5",
        // In the strip it is the thumbnail that is marked, in a circle (below).
        !collapsed && (active ? "bg-accent-soft" : "hover:bg-hover"),
      )}
    >
      {round ? (
        // A circle round the thumbnail. Its negative margin keeps the row's
        // size, so the thumbnail doesn't move.
        <span
          className={cn(
            "-m-1 flex size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-(--dur-fast) ease-(--ease)",
            collapsed && (active ? "bg-selected" : "group-hover/row:bg-hover"),
          )}
        >
          <Poster
            id={posterId}
            title={title}
            src={posterUrl}
            className="aspect-square size-9 rounded-full"
          />
        </span>
      ) : (
        <Poster id={posterId} title={title} src={posterUrl} />
      )}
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
          {/* Larger in the page lists, where there is room for it to be read at a glance. */}
          <StatusMark status={status} size={round ? "sm" : "md"} expand />
          <span className="sr-only">{STATUS_LABEL[status]}</span>
        </>
      )}
    </button>
  );
}
