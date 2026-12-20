import {
  BookmarkIcon,
  ClockIcon,
  DoneIcon,
  SkipIcon,
} from "@/components/ui/icons";
import { Marquee } from "@/components/ui/Marquee";
import { cn } from "@/lib/cn";
import {
  entryParts,
  formatWhen,
  getLastWatched,
  progressWords,
  watchedWhen,
} from "@/lib/entries";
import { getContinueFrom } from "@/lib/getContinueFrom";
import { typeLabel } from "@/lib/mediaTypes";
import {
  titleCounts,
  ENTRY_STATUS_LABEL,
  titleStatus,
  type EntryStatus,
} from "@/lib/status";
import type { MediaItem } from "@/types/media";
import { LOCALE } from "@/lib/locale";

/** What the list row and the grid card both say about a title, worked out once. */
export function titleFacts(item: MediaItem) {
  const status = titleStatus(item);
  const film = item.type === "movie";
  const total = item.entries.length;
  // Skipped films count towards the total done.
  const watched = titleCounts(item).finished;
  const words = progressWords(item.type);
  const next = getContinueFrom(item);
  const last = getLastWatched(item);

  let line: { label: string; value: string } | undefined;
  if (film) {
    // A movie has one date to give: when it was watched, or when it was added.
    const seen = item.entries.find((entry) => entry.watched);
    const when =
      status === "done" && seen
        ? watchedWhen(seen)
        : item.addedAt
          ? formatWhen(item.addedAt)
          : undefined;
    if (when) line = { label: seen ? "Watched" : "Added", value: when };
  } else {
    // A collection says what was last watched, or with what to begin; the
    // rest, what comes next.
    const starting = status === "new" && next;
    const pickLast = item.type === "collection" ? !starting : !next;
    const entry = pickLast ? last : next;
    if (entry) {
      line = {
        // Nothing marked yet: it starts, it doesn't continue.
        label: pickLast
          ? words.last
          : starting
            ? item.type === "collection"
              ? "Start with"
              : "Start"
            : "Continue from",
        value: entryParts(item.type, entry).code,
      };
    }
  }

  // A movie's one date, when it was added or watched, for showing date only.
  const date =
    film && (line?.label === "Added" || line?.label === "Watched")
      ? status === "done"
        ? item.entries.find((entry) => entry.watched)?.watchedAt
        : item.addedAt
      : undefined;

  return {
    status,
    film,
    date,
    total,
    watched,
    pct: total ? Math.round((watched / total) * 100) : 0,
    words,
    next,
    type: typeLabel(item.type),
    line,
    showProgress: !film && (total > 1 || status === "done"),
  };
}

/** "Dec 3", with the year when it isn't this one; no time of day. */
export function dateOnly(time: number | string) {
  const date = new Date(time);
  const thisYear = date.getFullYear() === new Date().getFullYear();
  return new Intl.DateTimeFormat(LOCALE, {
    month: "short",
    day: "numeric",
    ...(thisYear ? {} : { year: "numeric" }),
  }).format(date);
}

export type TitleFacts = ReturnType<typeof titleFacts>;

const PILL: Record<EntryStatus, { icon: React.ReactNode; style: string }> = {
  done: {
    icon: <DoneIcon />,
    style: "bg-(--success-soft) text-(--success-text)",
  },
  progress: {
    icon: <BookmarkIcon />,
    style:
      "bg-(--soft) text-(--accent-strong) shadow-[inset_0_0_0_1px_var(--bord)]",
  },
  new: { icon: <ClockIcon />, style: "bg-hover text-secondary" },
  skipped: { icon: <SkipIcon />, style: "bg-hover text-muted" },
};

/** Where a title stands, in words and an icon, as a list row says it. */
export function GroupStatusPill({
  status,
  neutral = false,
  className,
}: {
  status: EntryStatus;
  /** Grey in place of the accent, while titles are picked to be deleted. */
  neutral?: boolean;
  className?: string;
}) {
  const { icon, style } = PILL[status];
  return (
    <span
      className={cn(
        "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full pr-[11px] pl-[9px] text-[12.5px] font-bold whitespace-nowrap [&_svg]:size-3.5",
        neutral ? "bg-hover text-secondary" : style,
        className,
      )}
    >
      <span aria-hidden="true">{icon}</span>
      {ENTRY_STATUS_LABEL[status]}
    </span>
  );
}

/** Marks the first title not yet done. */
export function NextTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] shrink-0 items-center rounded-full bg-accent px-2.5 text-[11.5px] font-bold text-on-accent",
        className,
      )}
    >
      Next
    </span>
  );
}

export function TypeChip({
  children,
  small = false,
}: {
  children: React.ReactNode;
  /** A little smaller, for a row of them on a phone. */
  small?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center font-semibold whitespace-nowrap text-secondary",
        small
          ? "h-[22px] rounded-[7px] bg-hover px-2 text-[12px]"
          : "h-[22px] rounded-[7px] bg-hover px-2 text-[12px]",
      )}
    >
      {children}
    </span>
  );
}

/** A 6px bar, with the words for screen readers. */
export function ProgressBar({
  facts,
  className,
  neutral = false,
  label,
}: {
  facts: TitleFacts;
  /** What a screen reader hears, when "watched" or "read" is not enough. */
  label?: string;
  className?: string;
  neutral?: boolean;
}) {
  return (
    <span
      role="progressbar"
      aria-label={
        label ?? `${facts.watched} of ${facts.total} ${facts.words.done}`
      }
      aria-valuemin={0}
      aria-valuemax={facts.total}
      aria-valuenow={facts.watched}
      className={cn(
        "block h-1.5 overflow-hidden rounded-[3px] bg-border",
        className,
      )}
    >
      <span
        className={cn(
          "block h-full rounded-[3px]",
          neutral
            ? "bg-muted"
            : facts.pct === 100
              ? "bg-(--success)"
              : "bg-accent",
        )}
        style={{ width: `${facts.pct}%` }}
      />
    </span>
  );
}

/** "Last watched: Chapter 3": the value in a heavier weight. */
export function DetailLine({
  line,
  className,
  marquee = false,
}: {
  line: NonNullable<TitleFacts["line"]>;
  className?: string;
  /** One line that slides when it is too long, in place of being cut off. */
  marquee?: boolean;
}) {
  const text = (
    <>
      {line.label}:{" "}
      <span className="font-semibold text-secondary">{line.value}</span>
    </>
  );
  return (
    <p
      title={`${line.label}: ${line.value}`}
      className={cn("text-muted", className)}
    >
      {marquee ? <Marquee>{text}</Marquee> : text}
    </p>
  );
}

/** The focus ring every row, card and button gets. */
export const FOCUS =
  "outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";
