import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import {
  ENTRY_STATUS_LABEL,
  STATUS_LABEL,
  type EntryStatus,
} from "@/lib/status";
import { BookmarkIcon, ClockIcon, DoneIcon, SkipIcon } from "./icons";

const STATUS: Record<EntryStatus, { icon: ReactNode; style: string }> = {
  done: {
    icon: <DoneIcon />,
    style:
      "bg-(--success) text-(--on-success) shadow-[inset_0_1px_0_rgb(255_255_255/0.22)]",
  },
  progress: {
    icon: <BookmarkIcon />,
    style: "border border-accent/25 bg-accent-soft text-accent-hover",
  },
  new: {
    icon: <ClockIcon />,
    style: "bg-hover text-secondary",
  },
  skipped: {
    icon: <SkipIcon />,
    style: "bg-hover text-muted",
  },
};

/** The larger pill of the All Library rows and collection films. */
export function ListStatusPill({
  status,
  compact,
  row,
}: {
  status: EntryStatus;
  /** The smaller pill of a grid card. */
  compact?: boolean;
  /** The fixed-width pill of a film's row, its words always shown. */
  row?: boolean;
}) {
  const { icon, style } = STATUS[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-semibold whitespace-nowrap",
        compact
          ? "h-[26px] px-2.5 text-[12.5px] [&_svg]:size-[13px]"
          : row
            ? "h-[34px] justify-center px-3.5 text-[13px] min-[720px]:h-8 min-[720px]:w-[124px] [&_svg]:size-3.5"
            : "h-[30px] px-3 text-[0.8125rem] max-[480px]:px-2 [&_svg]:size-3.5",
        style,
        // White on the row tinted for the film you are up to.
        row &&
          status !== "done" &&
          "group-data-next/film:bg-surface group-data-next/film:ring-1 group-data-next/film:ring-(--accent-line) group-data-next/film:ring-inset",
      )}
    >
      <span aria-hidden="true">{icon}</span>
      {/* Words go on very narrow screens; the link's name still says them. */}
      <span className={cn(!row && "max-[480px]:sr-only")}>
        {ENTRY_STATUS_LABEL[status]}
      </span>
    </span>
  );
}

/** The Done a tap would make: soft, like the Continue watching tile, not solid. */
export function DonePreview({
  compact,
  row,
}: {
  compact?: boolean;
  row?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-(--success-soft) font-semibold whitespace-nowrap text-(--success-text) ring-1 ring-(--success) ring-inset",
        compact
          ? "h-[26px] px-2.5 text-[12.5px] [&_svg]:size-[13px]"
          : row
            ? "h-[34px] justify-center px-3.5 text-[13px] min-[720px]:h-8 min-[720px]:w-[124px] [&_svg]:size-3.5"
            : "h-[30px] px-3 text-[0.8125rem] [&_svg]:size-3.5",
      )}
    >
      <DoneIcon />
      {STATUS_LABEL.done}
    </span>
  );
}

/**
 * The status, which on hover of its row's toggle (but not of the menu button), becomes Done for a film not
 * yet done: the result of a tap, shown before it is made. Only from 1025px with a mouse: tablets and
 * phones have no hover.
 */
export function StatusWithPreview({
  status,
  preview,
  compact,
  row,
}: {
  status: EntryStatus;
  preview: boolean;
  compact?: boolean;
  row?: boolean;
}) {
  return (
    // A tap on the badge belongs to the row's toggle under it: while faded, the
    // pills would otherwise sit above that button and take the click.
    <span className="pointer-events-none grid justify-items-start">
      {/* The two take turns: the old one leaves before the Done one arrives, so
          their words never overlap half-faded. Leaving reverses the order. */}
      <span
        className={cn(
          "[grid-area:1/1]",
          preview &&
            "transition-opacity delay-150 duration-150 motion-reduce:transition-none motion-reduce:delay-0 min-[1025px]:[@media(hover:hover)]:group-[:hover:not([data-over-menu])]/toggle:opacity-0 min-[1025px]:[@media(hover:hover)]:group-[:hover:not([data-over-menu])]/toggle:delay-0",
        )}
      >
        <ListStatusPill status={status} compact={compact} row={row} />
      </span>
      {preview && (
        <span
          aria-hidden="true"
          className="opacity-0 transition-opacity duration-150 [grid-area:1/1] motion-reduce:transition-none motion-reduce:delay-0 min-[1025px]:[@media(hover:hover)]:group-[:hover:not([data-over-menu])]/toggle:opacity-100 min-[1025px]:[@media(hover:hover)]:group-[:hover:not([data-over-menu])]/toggle:delay-150"
        >
          <DonePreview compact={compact} row={row} />
        </span>
      )}
    </span>
  );
}
