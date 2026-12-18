import {
  BookmarkIcon,
  ClockIcon,
  DoneIcon,
  LinkIcon,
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
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    ...(thisYear ? {} : { year: "numeric" }),
  }).format(date);
}

export type TitleFacts = ReturnType<typeof titleFacts>;

const PILL: Record<EntryStatus, { icon: React.ReactNode; style: string }> = {
  done: { icon: <DoneIcon />, style: "bg-accent text-on-accent" },
  progress: {
    icon: <BookmarkIcon />,
    style: "bg-surface text-accent-hover ring-1 ring-accent/25 ring-inset",
  },
  new: { icon: <ClockIcon />, style: "bg-hover text-secondary" },
  skipped: { icon: <SkipIcon />, style: "bg-hover text-muted" },
};

/** Where a title stands, in words and an icon. The same in the list and the grid. */
export function GroupStatusPill({
  status,
  onPoster = false,
  neutral = false,
}: {
  status: EntryStatus;
  /** Grey in place of the accent, while titles are picked to be deleted. */
  neutral?: boolean;
  /** On a grid poster: a solid white pill with a soft shadow. */
  onPoster?: boolean;
}) {
  const { icon, style } = PILL[status];
  const grey = neutral && status !== "new" && status !== "skipped";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold whitespace-nowrap [&_svg]:size-3.5",
        onPoster ? "h-7" : "h-[30px]",
        onPoster && (status !== "done" || grey)
          ? cn(
              "bg-(--pill-bg-solid) shadow-(--shadow-deck-pill) ring-0",
              status === "progress" && !neutral
                ? "text-(--pill-ink)"
                : "text-(--pill-ink-muted)",
            )
          : grey
            ? "bg-hover text-secondary"
            : style,
      )}
    >
      <span aria-hidden="true">{icon}</span>
      {ENTRY_STATUS_LABEL[status]}
    </span>
  );
}

/** Marks the first title not yet done. */
export function NextTag({
  className,
  neutral = false,
}: {
  className?: string;
  neutral?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] shrink-0 items-center rounded-full px-2 text-[11.5px] font-bold",
        neutral
          ? "bg-(--pill-bg-solid) text-(--pill-ink-muted) ring-1 ring-border ring-inset"
          : "bg-surface text-accent-hover ring-1 ring-accent/25 ring-inset",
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

/** A title with a link saved beside its notes says so, by its type. */
export function LinkMark({ item }: { item: MediaItem }) {
  if (!item.link?.url) return null;
  return (
    <span
      title="Has a link"
      className="inline-flex size-[22px] shrink-0 items-center justify-center rounded-[7px] bg-accent-soft text-accent-hover [&_svg]:size-3.5"
    >
      <span aria-hidden="true" className="flex">
        <LinkIcon />
      </span>
      <span className="sr-only">Has a link</span>
    </span>
  );
}

/** A 6px bar, with the words for screen readers. */
export function ProgressBar({
  facts,
  className,
  neutral = false,
}: {
  facts: TitleFacts;
  className?: string;
  neutral?: boolean;
}) {
  return (
    <span
      role="progressbar"
      aria-label={`${facts.watched} of ${facts.total} ${facts.words.done}`}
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
          neutral ? "bg-muted" : "bg-accent",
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
