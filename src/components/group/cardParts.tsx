import {
  BookmarkIcon,
  CheckIcon,
  ClockIcon,
  DoneIcon,
  LinkIcon,
  SkipIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { getLastWatched } from "@/lib/entries";
import { typeInfo } from "@/lib/mediaTypes";
import { openNoteLink } from "@/lib/sharedSource";
import { ENTRY_STATUS_LABEL, type EntryStatus } from "@/lib/status";
import type { MediaItem } from "@/types/media";
import { dateOnly, type TitleFacts } from "./titleParts";

const STATUS = {
  progress: { icon: <BookmarkIcon />, ink: "text-(--pill-ink)" },
  done: { icon: <DoneIcon />, ink: "text-(--success-ink)" },
  new: { icon: <ClockIcon />, ink: "text-(--pill-ink-muted)" },
  skipped: { icon: <SkipIcon />, ink: "text-(--pill-ink-muted)" },
};

/** Where a title stands, on its cover. */
export function CardStatusPill({
  status,
  neutral,
}: {
  status: EntryStatus;
  /** Grey in place of the accent, while titles are picked to be deleted. */
  neutral: boolean;
}) {
  const { icon, ink } = STATUS[status];
  return (
    <span
      className={cn(
        "inline-flex h-[26px] items-center gap-1.5 rounded-full bg-(--pill-bg-solid) pr-[11px] pl-[9px] text-[12.5px] font-bold whitespace-nowrap shadow-(--shadow-deck-pill) sm:h-7 [&_svg]:size-3.5",
        neutral ? "text-(--pill-ink-muted)" : ink,
      )}
    >
      <span aria-hidden="true">{icon}</span>
      {ENTRY_STATUS_LABEL[status]}
    </span>
  );
}

/**
 * Opens the title's saved link, filled in for what comes next. A link that
 * can't be filled or opened is only marked as there.
 */
export function CardLink({
  item,
  facts,
}: {
  item: MediaItem;
  facts: TitleFacts;
}) {
  if (!item.link?.url) return null;
  const url = openNoteLink(
    item.link.url,
    facts.next ?? getLastWatched(item) ?? undefined,
  );
  const box =
    "flex size-6 shrink-0 items-center justify-center rounded-[8px] bg-(--soft) text-accent [&_svg]:size-[13px]";
  if (!url) {
    return (
      <span title="Has a link" className={box}>
        <LinkIcon />
        <span className="sr-only">Has a link</span>
      </span>
    );
  }
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Open link"
      title="Open link"
      // Above the card's own click layer.
      className={cn(
        box,
        "relative z-10 outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]",
      )}
    >
      <LinkIcon />
    </a>
  );
}

/** When the last of it was watched or read, if that was noted. */
export const finishedAt = (item: MediaItem) =>
  item.entries
    .flatMap((entry) => (entry.watched ? (entry.watchedAt ?? []) : []))
    .sort()
    .at(-1);

/** "chapters", "episode". */
export const unitWord = (item: MediaItem, total: number) =>
  `${typeInfo(item.type).unit}${total === 1 ? "" : "s"}`;

/** The bar and the line under it: the same height whatever the title's state. */
export function CardProgress({
  item,
  facts,
  neutral,
}: {
  item: MediaItem;
  facts: TitleFacts;
  neutral: boolean;
}) {
  const { status, watched, total, pct } = facts;
  const done = status === "done";
  const idle = status === "new" || status === "skipped";
  const when = done ? finishedAt(item) : undefined;
  const unit = unitWord(item, total);
  const word = facts.words.done;
  return (
    <div className="mt-2.5">
      <span
        role="progressbar"
        aria-label={`${watched} of ${total} ${unit}`}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={watched}
        className="block h-1.5 overflow-hidden rounded-[3px] bg-border"
      >
        <span
          className={cn(
            "block h-full rounded-[3px]",
            neutral ? "bg-muted" : done ? "bg-(--success)" : "bg-accent",
          )}
          style={{ width: `${done ? 100 : idle ? 0 : pct}%` }}
        />
      </span>
      <p className="mt-1.5 flex h-[18px] items-center justify-between gap-1 text-[12px] whitespace-nowrap text-muted sm:text-[12.5px]">
        {done ? (
          <>
            <b className="truncate font-bold text-primary">
              {word.charAt(0).toUpperCase() + word.slice(1)}
              {when && ` ${dateOnly(when)}`}
            </b>
            <span
              aria-hidden="true"
              className="flex shrink-0 text-(--success) [&_svg]:size-3.5"
            >
              <CheckIcon />
            </span>
          </>
        ) : idle ? (
          <>
            <span className="font-semibold">{ENTRY_STATUS_LABEL[status]}</span>
            <span>0%</span>
          </>
        ) : (
          <>
            <span className="truncate font-medium">
              <b className="font-bold text-primary">{watched}</b> of {total}
            </span>
            <b className="font-bold text-(--accent-strong)">{pct}%</b>
          </>
        )}
      </p>
    </div>
  );
}
