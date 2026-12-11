import { cn } from "@/lib/cn";
import { STATUS_LABEL, type Status } from "@/lib/status";
import { BookmarkIcon, ClockIcon, DoneIcon } from "./icons";

const PILL = {
  done: { icon: <DoneIcon />, style: "border-accent bg-accent text-on-accent" },
  progress: {
    icon: <BookmarkIcon />,
    style: "border-border bg-surface text-accent-hover",
  },
  new: {
    icon: <ClockIcon />,
    style: "border-border bg-surface text-secondary",
  },
} satisfies Record<Status, { icon: React.ReactNode; style: string }>;

/** Where a title stands, in words and an icon, never by colour alone. */
export function StatusPill({
  status,
  size = "sm",
  className,
}: {
  status: Status;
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
      {STATUS_LABEL[status]}
    </span>
  );
}
