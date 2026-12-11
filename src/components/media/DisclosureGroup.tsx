"use client";

import { useState, type ReactNode } from "react";
import {
  BookmarkIcon,
  ChevronIcon,
  ClockIcon,
  DoneIcon,
} from "@/components/ui/icons";
import { StatusMark } from "@/components/ui/StatusMark";
import { cn } from "@/lib/cn";
import { STATUS_LABEL, type Status } from "@/lib/status";

const PILL_ICON = {
  done: <DoneIcon />,
  progress: <BookmarkIcon />,
  new: <ClockIcon />,
} satisfies Record<Status, React.ReactNode>;

/** A collapsible group. Closed groups don't render their contents. */
export function DisclosureGroup({
  title,
  headingLevel: Heading,
  summary,
  status,
  defaultOpen,
  action,
  reserve,
  stacked,
  season,
  className,
  children,
}: {
  title: ReactNode;
  headingLevel: "h2" | "h3";
  summary: string;
  status: Status;
  defaultOpen: boolean;
  /** A button on the header line, shown while open. */
  action?: ReactNode;
  /** Room the summary keeps clear for the action, when it's more than one control. */
  reserve?: string;
  /** The header is narrow, so the action keeps a smaller room clear. */
  stacked?: boolean;
  /** A season of a show: a taller header with its progress as a pill. */
  season?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const showAction = open && Boolean(action);
  // A season's progress as a pill. Closed, it sits at the right; open, it sits
  // beside the action's buttons.
  const pill = season && (
    <span
      className={cn(
        "inline-flex h-[26px] items-center gap-1.5 rounded-full bg-hover px-2.5 text-[12.5px] font-semibold [&_svg]:size-3.5",
        status === "new" ? "text-secondary" : "text-accent-hover",
      )}
    >
      {PILL_ICON[status]}
      <span className="sr-only">{STATUS_LABEL[status]}</span>
      {summary}
    </span>
  );

  return (
    <details
      open={open}
      onToggle={(event) => {
        // `toggle` bubbles in React, so ignore nested groups.
        if (event.target === event.currentTarget) {
          setOpen(event.currentTarget.open);
        }
      }}
      className={cn(
        "relative [&[open]>summary>[data-chevron]]:rotate-90",
        // An open season keeps room under its episodes, however many are marked.
        season && open && "pb-3",
        className,
      )}
    >
      <summary
        className={cn(
          "flex cursor-pointer list-none items-center gap-2 rounded-md px-2 [&::-webkit-details-marker]:hidden",
          season ? "min-h-13 px-3 min-[720px]:min-h-15" : "min-h-14",
          // Leave room for the action, which can't sit inside a summary.
          showAction &&
            (reserve ??
              (stacked
                ? "pr-32"
                : season
                  ? "pr-48 min-[720px]:pr-64"
                  : "pr-40")),
        )}
      >
        <span
          data-chevron
          className="transition-transform duration-(--dur-fast) ease-(--ease)"
        >
          <ChevronIcon />
        </span>
        <span className={cn("min-w-0 flex-1", "flex items-center gap-2")}>
          <Heading
            className={cn(
              "min-w-0 font-semibold",
              season ? "text-[15.5px] font-bold" : "flex-1",
            )}
          >
            {title}
          </Heading>
          {season ? (
            !showAction && <span className="ml-auto">{pill}</span>
          ) : (
            <span className="flex items-center gap-1.5 text-caption text-secondary">
              <StatusMark status={status} size="sm" />
              <span className="sr-only">{STATUS_LABEL[status]}</span>
              {summary}
            </span>
          )}
        </span>
      </summary>
      {showAction && (
        <div
          className={cn(
            "absolute top-0 flex items-center gap-2",
            season
              ? "right-3 h-13 min-[720px]:top-1 min-[720px]:right-4 min-[720px]:h-15"
              : "right-2 h-14",
          )}
        >
          {pill}
          {action}
        </div>
      )}
      {open && children}
    </details>
  );
}
