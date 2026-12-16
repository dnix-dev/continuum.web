import { cn } from "@/lib/cn";
import { ENTRY_STATUS_LABEL, type EntryStatus } from "@/lib/status";
import { BookmarkIcon, ClockIcon, DoneIcon, SkipIcon } from "./icons";

const ICONS = {
  done: DoneIcon,
  progress: BookmarkIcon,
  new: ClockIcon,
  skipped: SkipIcon,
};

const COLORS: Record<EntryStatus, string> = {
  done: "bg-accent text-on-accent",
  progress: "bg-accent-soft text-primary",
  new: "bg-hover text-secondary",
  skipped: "bg-hover text-muted",
};

/**
 * The app's one way of showing progress: a double check, a bookmark or a clock.
 * Decorative, so give the meaning in text nearby (or for screen readers).
 *
 * With `expand`, a mouse over it widens it to say the word beside the icon
 * (Done, Ongoing or Not started). Touch screens never hover, so they keep the
 * plain icon.
 */
export function StatusMark({
  status,
  size = "md",
  expand = false,
  className,
}: {
  status: EntryStatus;
  size?: "sm" | "md";
  expand?: boolean;
  className?: string;
}) {
  const Icon = ICONS[status];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "group/mark inline-flex shrink-0 items-center justify-center rounded-full",
        COLORS[status],
        className,
      )}
    >
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center",
          size === "sm" ? "size-5 [&>svg]:size-3.5" : "size-8 [&>svg]:size-4.5",
        )}
      >
        <Icon />
      </span>
      {expand && (
        // Zero wide until hovered; the pill then grows to fit the word.
        <span className="max-w-0 overflow-hidden text-caption font-medium whitespace-nowrap opacity-0 transition-[max-width,opacity,padding] duration-(--dur-base) ease-(--ease) [@media(hover:hover)]:group-hover/mark:max-w-28 [@media(hover:hover)]:group-hover/mark:pr-3 [@media(hover:hover)]:group-hover/mark:opacity-100">
          {ENTRY_STATUS_LABEL[status]}
        </span>
      )}
    </span>
  );
}
