"use client";

import { CoverStack } from "@/components/library/cover-stack";
import { Poster } from "@/components/media/Poster";
import {
  BookmarkIcon,
  ClockIcon,
  DoneIcon,
  LinkIcon,
  ShareIcon,
  SkipIcon,
} from "@/components/ui/icons";
import { Tip } from "@/components/ui/tip";
import { cn } from "@/lib/cn";
import { ENTRY_STATUS_LABEL, type EntryStatus } from "@/lib/status";

const ICONS = {
  done: <DoneIcon />,
  progress: <BookmarkIcon />,
  new: <ClockIcon />,
  skipped: <SkipIcon />,
};

// Each stage as a small rounded square: a double check on a soft tint, a bookmark in a
// white square with an accent border, a clock on a neutral fill.
const CHIP = {
  done: "bg-accent-soft text-accent-hover",
  progress: "border border-accent/30 bg-surface text-accent-hover",
  new: "bg-hover text-muted",
  skipped: "bg-hover text-muted",
};

// The rail's dot for the stage.
const DOT = {
  done: "bg-accent",
  progress: "border-2 border-accent-hover bg-surface",
  new: "bg-muted/50",
  skipped: "bg-muted",
};

/** The stage as a small chip: a double check for Done, a bookmark, or a clock. */
function StatusChip({ status }: { status: EntryStatus }) {
  return (
    <Tip label={ENTRY_STATUS_LABEL[status]}>
      <span
        role="img"
        aria-label={ENTRY_STATUS_LABEL[status]}
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded-sm [&_svg]:size-3.5",
          status === "done" && "[&_svg]:stroke-[2.6]",
          CHIP[status],
        )}
      >
        {ICONS[status]}
      </span>
    </Tip>
  );
}

/** What a group's share badge says; the row's name carries it for a screen reader. */
export const SHARE_NOTE = {
  shared: "shared by you",
  copied: "copied from a shared group",
} as const;
export type ShareKind = keyof typeof SHARE_NOTE;

/** What the badge's hover hint says. */
const SHARE_HINT = {
  shared: "Shared by you",
  copied: "Copied from a shared group",
} as const;

/**
 * A small share mark on the corner of a group's covers: shared, or a copy of
 * one. Its hint is for the pointer; the row's own name already says it for a
 * screen reader, so the mark itself is hidden from one.
 */
function ShareBadge({ kind }: { kind: ShareKind }) {
  return (
    <Tip label={SHARE_HINT[kind]}>
      <span
        aria-hidden="true"
        className={cn(
          "absolute -top-[3px] -right-[3px] flex size-4 items-center justify-center rounded-full ring-2 ring-surface [&_svg]:size-2.5 [&_svg]:stroke-[2.6]",
          // Shared by you or copied from another: the same tile, told apart by
          // the icon (the share arrow or the link).
          "bg-surface bg-[linear-gradient(var(--accent-soft),var(--accent-soft))] text-accent-hover shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_45%,transparent)]",
        )}
      >
        {kind === "shared" ? <ShareIcon /> : <LinkIcon />}
      </span>
    </Tip>
  );
}

/**
 * A group's covers in the sidebar's 40px square: up to three, stacked as on the
 * group's card.
 */
function GroupCovers({
  covers,
}: {
  covers: { id: string; title: string; posterUrl?: string }[];
}) {
  return (
    <CoverStack
      items={covers}
      // Three covers at 24px, each 8px further on: together they fill the 40px slot.
      className="aspect-2/3 w-[24px] rounded-[5px] [&:not(:first-child)]:-ml-[16px]"
      edgeClassName="flex size-10 shrink-0 items-center justify-center overflow-hidden"
    />
  );
}

/**
 * One title or group in the sidebar. Opened: a rounded-square cover, its name
 * and a line under it, and the stage as a chip. In the rail: the cover alone,
 * with a small dot for the stage, and everything it says in its name.
 * A group shows its first three titles' covers, stacked.
 */
export function SidebarRow({
  posterId,
  posterUrl,
  covers,
  title,
  detail,
  status,
  active,
  collapsed,
  share,
  onSelect,
}: {
  posterId: string;
  posterUrl?: string;
  /** A group's titles: shown as a stack of covers instead of one poster. */
  covers?: { id: string; title: string; posterUrl?: string }[];
  title: string;
  detail: string;
  status: EntryStatus;
  active: boolean;
  collapsed: boolean;
  /** A group that is shared, or copied from a shared one. */
  share?: ShareKind;
  onSelect: () => void;
}) {
  const said = `${title}, ${detail}${share ? `, ${SHARE_NOTE[share]}` : ""}, ${ENTRY_STATUS_LABEL[status]}`;
  if (collapsed) {
    return (
      // A 56px slot with the 40px cover in its middle: the row it will be when
      // opened, at the same height.
      <button
        type="button"
        onClick={onSelect}
        aria-label={said}
        aria-current={active ? "page" : undefined}
        className="group relative flex h-14 w-full items-center justify-center rounded-md outline-none focus-visible:shadow-(--shadow-add-focus)"
      >
        {active && (
          <span
            aria-hidden="true"
            className="absolute top-1/2 left-0 h-7 w-1 -translate-y-1/2 rounded-r-[4px] bg-accent"
          />
        )}
        <span className="relative">
          {covers ? (
            <GroupCovers covers={covers} />
          ) : (
            <Poster
              id={posterId}
              title={title}
              src={posterUrl}
              className="aspect-square size-10 rounded-sm shadow-[0_0_0_1px_var(--border)]"
            />
          )}
          {share && <ShareBadge kind={share} />}
          <span
            aria-hidden="true"
            className={cn(
              "absolute -right-[3px] -bottom-[3px] size-2.5 rounded-full ring-2 ring-surface",
              DOT[status],
            )}
          />
        </span>
      </button>
    );
  }

  return (
    <div className="relative">
      {active && (
        <span
          aria-hidden="true"
          className="absolute top-1/2 -left-3 h-7 w-1 -translate-y-1/2 rounded-r-[4px] bg-accent"
        />
      )}
      <button
        type="button"
        onClick={onSelect}
        // The chip speaks for itself below; the row's name carries the rest.
        aria-label={said}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex h-14 w-full items-center gap-3 rounded-md pr-11 pl-2 text-left transition-colors duration-150 outline-none focus-visible:shadow-(--shadow-add-focus) motion-reduce:transition-none",
          active ? "bg-accent/10" : "hover:bg-hover",
        )}
      >
        <span className="relative shrink-0">
          {covers ? (
            <GroupCovers covers={covers} />
          ) : (
            <Poster
              id={posterId}
              title={title}
              src={posterUrl}
              className="aspect-square size-10 rounded-sm shadow-[0_0_0_1px_var(--border)]"
            />
          )}
          {share && <ShareBadge kind={share} />}
        </span>
        <span aria-hidden="true" className="min-w-0 flex-1">
          <span
            className={cn(
              "block truncate text-[0.90625rem] leading-tight font-semibold tracking-tight",
              active && "text-accent-hover",
            )}
          >
            {title}
          </span>
          <span className="mt-px block truncate text-[0.75rem] text-secondary">
            {detail}
          </span>
        </span>
      </button>
      {/* Beside the row's button, not in it, so its hint can take focus. */}
      <span className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2">
        <span className="pointer-events-auto">
          <StatusChip status={status} />
        </span>
      </span>
    </div>
  );
}
