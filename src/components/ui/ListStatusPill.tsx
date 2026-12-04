import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { STATUS_LABEL, type Status } from "@/lib/status";
import { BookmarkIcon, ClockIcon, DoneIcon } from "./icons";

const STATUS: Record<Status, { icon: ReactNode; style: string }> = {
  done: {
    icon: <DoneIcon />,
    style:
      "bg-accent text-on-accent shadow-[inset_0_1px_0_rgb(255_255_255/0.22)]",
  },
  progress: {
    icon: <BookmarkIcon />,
    style: "border border-accent/25 bg-accent-soft text-accent-hover",
  },
  new: {
    icon: <ClockIcon />,
    style: "bg-hover text-secondary",
  },
};

/** The larger pill of the All Library rows and collection films. */
export function ListStatusPill({
  status,
  compact,
}: {
  status: Status;
  /** The smaller pill of a grid card. */
  compact?: boolean;
}) {
  const { icon, style } = STATUS[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-semibold whitespace-nowrap",
        compact
          ? "h-[26px] px-2.5 text-[12.5px] [&_svg]:size-[13px]"
          : "h-[30px] px-3 text-[0.8125rem] max-[480px]:px-2 [&_svg]:size-3.5",
        style,
      )}
    >
      <span aria-hidden="true">{icon}</span>
      {/* Words go on very narrow screens; the link's name still says them. */}
      <span className="max-[480px]:sr-only">{STATUS_LABEL[status]}</span>
    </span>
  );
}

/** The Done a tap would make: soft, like the Continue watching tile, not solid. */
export function DonePreview({ compact }: { compact?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-accent-soft font-semibold whitespace-nowrap text-accent-hover ring-1 ring-accent/25 ring-inset",
        compact
          ? "h-[26px] px-2.5 text-[12.5px] [&_svg]:size-[13px]"
          : "h-[30px] px-3 text-[0.8125rem] [&_svg]:size-3.5",
      )}
    >
      <DoneIcon />
      {STATUS_LABEL.done}
    </span>
  );
}

/**
 * The status, which on hover of its row's toggle becomes Done for a film not
 * yet done: the result of a tap, shown before it is made.
 */
export function StatusWithPreview({
  status,
  preview,
  compact,
}: {
  status: Status;
  preview: boolean;
  compact?: boolean;
}) {
  return (
    <span className="grid justify-items-start">
      {/* The two take turns: the old one leaves before the Done one arrives, so
          their words never overlap half-faded. Leaving reverses the order. */}
      <span
        className={cn(
          "[grid-area:1/1]",
          preview &&
            "transition-opacity delay-150 duration-150 group-hover/toggle:opacity-0 group-hover/toggle:delay-0 motion-reduce:transition-none motion-reduce:delay-0",
        )}
      >
        <ListStatusPill status={status} compact={compact} />
      </span>
      {preview && (
        <span
          aria-hidden="true"
          className="opacity-0 transition-opacity duration-150 [grid-area:1/1] group-hover/toggle:opacity-100 group-hover/toggle:delay-150 motion-reduce:transition-none motion-reduce:delay-0"
        >
          <DonePreview compact={compact} />
        </span>
      )}
    </span>
  );
}
