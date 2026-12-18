"use client";

import { Poster } from "@/components/media/Poster";
import { Fragment, type ReactNode } from "react";
import { ActionMenu, type MenuAction } from "@/components/ui/ActionMenu";
import {
  BookmarkIcon,
  ClockIcon,
  DoneIcon,
  FolderIcon,
  SkipIcon,
} from "@/components/ui/icons";
import { SourceMark } from "@/components/media/SourceChip";
import { Marquee } from "@/components/ui/Marquee";
import { TypeIcon } from "@/components/ui/type-icon";
import { cn } from "@/lib/cn";
import { typeLabel } from "@/lib/mediaTypes";
import { STATUS_LABEL, type EntryStatus } from "@/lib/status";
import type { ItemSource } from "@/lib/sources";
import type { MediaType } from "@/types/media";

export type CardStatus = "done" | "ongoing" | "not_started" | "skipped";

/** The app's own status names, as the card names them. */
export const toCardStatus = (status: EntryStatus): CardStatus =>
  status === "skipped"
    ? "skipped"
    : status === "done"
      ? "done"
      : status === "progress"
        ? "ongoing"
        : "not_started";

const WORDS: Record<CardStatus, string> = {
  done: STATUS_LABEL.done,
  ongoing: STATUS_LABEL.progress,
  not_started: STATUS_LABEL.new,
  skipped: "Skipped",
};

type Size = "sm" | "md" | "lg";

// What each size changes: the cover's corners, the pill, and the words.
const SIZES: Record<
  Size,
  {
    width: string;
    radius: string;
    inset: string;
    pill: string;
    title: string;
    meta: string;
  }
> = {
  sm: {
    width: "w-[120px] shrink-0",
    radius: "rounded-sm",
    inset: "bottom-1.5 left-1.5",
    pill: "h-5 text-[0.65625rem]",
    title: "text-[0.78125rem]",
    meta: "text-[0.6875rem]",
  },
  md: {
    width: "w-full",
    radius: "rounded-md",
    inset: "bottom-2 left-2",
    pill: "h-6 text-[0.71875rem]",
    title: "text-[0.84375rem]",
    meta: "text-[0.75rem]",
  },
  lg: {
    width: "w-full",
    radius: "rounded-md",
    inset: "bottom-2.5 left-2.5",
    pill: "h-[26px] text-[0.75rem]",
    title: "text-[0.9375rem]",
    meta: "text-[0.78125rem]",
  },
};

/**
 * One poster tile for every poster grid: the cover (2:3, with a hairline ring
 * and a soft shade at the foot), a labelled status pill and an optional
 * progress bar on it, then the title (two lines at most), the meta line the
 * page chooses, and the group if there is one. The whole tile is one link; the
 * "⋯" is a separate button. It holds no data and fetches none: pages pass what
 * they have, and what they leave out simply isn't drawn.
 */
export function MediaCard({
  href,
  onOpen,
  title,
  meta,
  coverUrl,
  cover,
  type,
  status,
  progressLabel,
  progressPct,
  group,
  source,
  size = "md",
  showStatus = true,
  actions,
  actionsLabel,
  picked,
  ringed = false,
  clipTitle = false,
  details,
  metaAction,
  compactMeta = false,
  marqueeTitle = false,
  metaParts,
  footer,
}: {
  /** The address of the title, so it can also open in a new tab. */
  href: string;
  /** A plain click goes there within the app. */
  onOpen: () => void;
  title: string;
  /** The one line under the title, chosen by the page. */
  meta?: string;
  coverUrl?: string | null;
  /** Artwork of its own in place of the one image, such as a group's stacked covers. */
  cover?: ReactNode;
  type?: MediaType;
  status: CardStatus;
  /** Shown in the pill in place of "Ongoing", such as "Ch. 19" or "2 of 9". */
  progressLabel?: string;
  /** 0 to 100. The bar is drawn only when this is given. */
  progressPct?: number;
  /** The group, or every group the title is in; each gets its folder icon. */
  group?: string | string[];
  /** Where it is watched or read, as a small mark beside the meta line. */
  source?: ItemSource;
  size?: Size;
  showStatus?: boolean;
  /** The "⋯" menu; no button without it. */
  actions?: MenuAction[];
  actionsLabel?: string;
  /** Picked for an action on several titles: the poster takes the accent border. */
  picked?: boolean;
  /** Rings the poster and colours the title, as for a title picked. */
  ringed?: boolean;
  /** Ends a long title with an ellipsis instead of letting it slide. */
  clipTitle?: boolean;
  /** Extra lines under the title, such as where it was left. */
  details?: ReactNode;
  /** A control beside the meta line; it must stop its own clicks. */
  metaAction?: ReactNode;
  /** The meta line hugs the title, for a tighter tile. */
  compactMeta?: boolean;
  /** The title keeps to one line, sliding when it is too long for it. */
  marqueeTitle?: boolean;
  /**
   * The meta line as parts with a dot between them, in place of `meta`; the
   * title then keeps to one line, ending with an ellipsis.
   */
  metaParts?: string[];
  /**
   * A row under the words, beside the link and never inside it. Pointing at it
   * or the card rings the poster.
   */
  footer?: ReactNode;
}) {
  const look = SIZES[size];
  const word =
    status === "ongoing" && progressLabel ? progressLabel : WORDS[status];
  const bar = progressPct !== undefined;
  const names = group ? [group].flat() : [];
  const name = [
    title,
    // The parts may already name the type.
    !metaParts && type && typeLabel(type),
    meta,
    ...(metaParts ?? []),
    WORDS[status],
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className={cn("group relative min-w-0", look.width)}>
      <a
        href={href}
        onClick={(event) => {
          // While picking, every click picks; Shift picks a run of them.
          if (picked !== undefined) {
            event.preventDefault();
            onOpen();
            return;
          }
          if (
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.button !== 0
          )
            return;
          event.preventDefault();
          onOpen();
        }}
        aria-label={name}
        className="block min-w-0 outline-none"
      >
        <span
          aria-hidden="true"
          className={cn(
            cn(
              "relative block aspect-2/3 w-full overflow-hidden border-2 bg-hover shadow-(--shadow-media) transition-[translate,box-shadow,border-color] duration-150 ease-out",
              picked ? "border-accent" : "border-transparent",
            ),
            "group-hover:-translate-y-[3px] group-hover:border-accent group-hover:shadow-(--shadow-media-hover) group-has-[a:focus-visible]:shadow-(--shadow-add-focus) motion-reduce:transition-shadow motion-reduce:group-hover:translate-y-0",
            look.radius,
            ringed && "shadow-(--shadow-picked)",
          )}
        >
          {cover ? (
            cover
          ) : coverUrl ? (
            <Poster
              id={name}
              title={name}
              src={coverUrl}
              className="absolute inset-0 aspect-auto size-full rounded-none text-3xl"
            />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center text-muted [&_svg]:size-[30px]">
              {type && <TypeIcon type={type} />}
            </span>
          )}
          {/* A soft shade at the foot, so the pill reads on any artwork. */}
          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-(image:--card-scrim)" />
          {showStatus && (
            <span
              className={cn(
                "absolute inline-flex items-center gap-1 rounded-full pr-[9px] pl-[7px] font-semibold whitespace-nowrap [&_svg]:size-3",
                look.inset,
                look.pill,
                // Clear of the bar when there is one.
                bar && "mb-1.5",
                status === "done"
                  ? "bg-(--success) text-(--on-success) shadow-[inset_0_1px_0_rgb(255_255_255/0.22)]"
                  : cn(
                      "bg-(--pill-bg)",
                      status === "ongoing"
                        ? "text-(--pill-ink)"
                        : "text-(--pill-ink-muted)",
                    ),
              )}
            >
              {status === "done" ? (
                <DoneIcon />
              ) : status === "ongoing" ? (
                <BookmarkIcon />
              ) : status === "skipped" ? (
                <SkipIcon />
              ) : (
                <ClockIcon />
              )}
              {word}
            </span>
          )}
          {bar && (
            <span
              className={cn(
                "absolute inset-x-0 bottom-0 h-1 bg-(--pill-track)",
              )}
            >
              <span
                className={cn(
                  "block h-full rounded-r-full",
                  progressPct >= 100 ? "bg-(--success)" : "bg-accent",
                )}
                style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
              />
            </span>
          )}
        </span>
        <span aria-hidden="true" className="mt-2.5 block">
          {metaParts ? (
            <span className="block px-0.5">
              <span
                title={title}
                className={cn(
                  "block min-w-0 text-[14.5px] leading-5 font-semibold",
                  clipTitle && "truncate",
                  ringed && "text-(--accent-strong)",
                )}
              >
                {clipTitle ? title : <Marquee>{title}</Marquee>}
              </span>
              <span className="mt-px flex items-center gap-1.5 text-[12.5px] leading-[18px] whitespace-nowrap text-muted">
                {metaParts.map((part, index) => (
                  <Fragment key={part}>
                    {index > 0 && (
                      <span className="size-[3px] shrink-0 rounded-full bg-muted/50" />
                    )}
                    <span className={cn(index > 0 && "min-w-0")}>
                      {index > 0 ? <Marquee>{part}</Marquee> : part}
                    </span>
                  </Fragment>
                ))}
              </span>
            </span>
          ) : marqueeTitle ? (
            // Stops short of the control on the right, which spans both lines.
            <span className={cn("block", metaAction && "pr-9")}>
              <Marquee
                className={cn("leading-[1.3] font-semibold", look.title)}
              >
                {title}
              </Marquee>
            </span>
          ) : (
            <span
              className={cn(
                "line-clamp-2 leading-[1.3] font-semibold break-words",
                look.title,
              )}
            >
              {title}
            </span>
          )}
          {metaAction ? (
            <span
              className={cn(
                "relative flex items-center gap-2",
                compactMeta ? "mt-0" : "mt-[3px]",
              )}
            >
              <span
                className={cn(
                  "block min-w-0 pr-8 text-secondary",
                  look.meta,
                  compactMeta && "leading-[14px]",
                )}
              >
                <Marquee>{meta}</Marquee>
              </span>
              <span className="ml-auto shrink-0">{metaAction}</span>
            </span>
          ) : (
            meta && (
              <span
                className={cn(
                  "flex items-center gap-1.5 text-secondary",
                  compactMeta ? "mt-0 leading-[14px]" : "mt-[3px]",
                  look.meta,
                )}
              >
                <span className="min-w-0">
                  <Marquee>{meta}</Marquee>
                </span>
                <SourceMark source={source} />
              </span>
            )
          )}
          {names.length > 0 && (
            // One line; when the groups are wider than the card they slide.
            <Marquee className={cn("mt-[3px] text-muted", look.meta)}>
              <span className="inline-flex items-center gap-2.5">
                {names.map((name) => (
                  <span
                    key={name}
                    className="inline-flex items-center gap-1 [&_svg]:size-3"
                  >
                    <FolderIcon />
                    {name}
                  </span>
                ))}
              </span>
            </Marquee>
          )}
          {details}
        </span>
      </a>
      {footer && <div className="mt-2.5 flex h-11 gap-2">{footer}</div>}
      {actions && actions.length > 0 && (
        // Beside the link, not inside it, so it never opens the title.
        <ActionMenu
          label={actionsLabel ?? `More actions for ${title}`}
          actions={actions}
          className="absolute top-2 right-2 size-[30px] rounded-md bg-(--pill-bg) text-(--pill-ink-muted) opacity-0 shadow-sm transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100 hover:bg-(--pill-bg-solid) hover:text-(--pill-ink-muted) motion-reduce:transition-none [@media(hover:none)]:opacity-100"
        />
      )}
    </div>
  );
}

/** The card's shape while its titles load: a cover and two bars. */
export function MediaCardSkeleton({ size = "md" }: { size?: Size }) {
  const look = SIZES[size];
  return (
    <div aria-hidden="true" className={cn("min-w-0", look.width)}>
      <div
        className={cn(
          "aspect-2/3 w-full animate-pulse bg-selected motion-reduce:animate-none",
          look.radius,
        )}
      />
      <div className="mt-2.5 h-3.5 w-4/5 animate-pulse rounded-sm bg-selected motion-reduce:animate-none" />
      <div className="mt-2 h-3 w-1/2 animate-pulse rounded-sm bg-selected motion-reduce:animate-none" />
    </div>
  );
}
