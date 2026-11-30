import { cn } from "@/lib/cn";
import type { Status } from "@/lib/status";
import { BookmarkIcon, ClockIcon, DoneIcon } from "./icons";

const ICONS = { done: DoneIcon, progress: BookmarkIcon, new: ClockIcon };

/**
 * The app's one way of showing progress: a double check, a bookmark or a clock.
 * Decorative, so give the meaning in text nearby (or for screen readers).
 */
export function StatusMark({
  status,
  size = "md",
  className,
}: {
  status: Status;
  size?: "sm" | "md";
  className?: string;
}) {
  const Icon = ICONS[status];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full",
        size === "sm" ? "size-5 [&>svg]:size-3.5" : "size-8 [&>svg]:size-4.5",
        status === "done" && "bg-accent text-on-accent",
        status === "progress" && "bg-accent-soft text-primary",
        status === "new" && "bg-hover text-secondary",
        className,
      )}
    >
      <Icon />
    </span>
  );
}
