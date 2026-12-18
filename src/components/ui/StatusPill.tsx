import { cn } from "@/lib/cn";
import { ENTRY_STATUS_LABEL, type EntryStatus } from "@/lib/status";
import { BookmarkIcon, ClockIcon, DoneIcon, SkipIcon } from "./icons";

const PILL = {
  done: {
    icon: <DoneIcon />,
    style: "border-(--success) bg-(--success) text-(--on-success)",
  },
  progress: {
    icon: <BookmarkIcon />,
    style: "border-border bg-surface text-accent-hover",
  },
  new: {
    icon: <ClockIcon />,
    style: "border-border bg-surface text-secondary",
  },
  skipped: {
    icon: <SkipIcon />,
    style: "border-border bg-surface text-muted",
  },
} satisfies Record<EntryStatus, { icon: React.ReactNode; style: string }>;

/** Where a title stands, in words and an icon, never by colour alone. */
export function StatusPill({
  status,
  size = "sm",
  className,
}: {
  status: EntryStatus;
  /** "sm" is 24px high, "md" 28px. */
  size?: "sm" | "md";
  /** Extra classes, such as a smaller size at one breakpoint. */
  className?: string;
}) {
  const { icon, style } = PILL[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border font-semibold whitespace-nowrap",
        size === "md"
          ? "h-7 gap-1.5 px-[11px] text-[13px] [&_svg]:size-3.5"
          : "h-6 gap-1.5 px-[9px] text-xs [&_svg]:size-3",
        style,
        className,
      )}
    >
      <span aria-hidden="true">{icon}</span>
      {ENTRY_STATUS_LABEL[status]}
    </span>
  );
}
