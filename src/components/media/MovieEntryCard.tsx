import type { ReactNode } from "react";
import { MarkButton } from "@/components/media/MarkButton";
import {
  BookmarkIcon,
  ClockIcon,
  DoneIcon,
  SkipIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { progressWords, watchedWhen } from "@/lib/entries";
import { duration } from "@/lib/titleInfo";
import type { Entry } from "@/types/media";
import { Marquee } from "@/components/ui/Marquee";

const BUTTON =
  "inline-flex h-[46px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[12px] px-[18px] text-[14px] font-semibold whitespace-nowrap outline-none transition-colors duration-(--dur-fast) ease-(--ease) focus-visible:shadow-[0_0_0_3px_var(--ring)] max-[720px]:order-last max-[720px]:w-full min-[720px]:h-10";

/**
 * A movie's one release as a card: where it stands as an icon, its name and
 * date, how far you got, the button marking it and the menu. On a phone the
 * progress and the button take lines of their own.
 */
export function MovieEntryCard({
  entry,
  title,
  details,
  position,
  onToggle,
  onUnskip,
  menu,
}: {
  entry: Entry;
  title: string;
  /** The line under the name, such as "Oct 20, 2022 · Movie". */
  details: string;
  /** Where you stopped, in minutes, while it is not finished. */
  position?: number;
  onToggle: () => void;
  onUnskip: () => void;
  menu?: ReactNode;
}) {
  const { done, Done } = progressWords("movie");
  const when = watchedWhen(entry);
  const { runtime } = entry;

  return (
    <div
      className={cn(
        "flex min-h-24 flex-wrap items-center gap-x-3 gap-y-2.5 rounded-[20px] border p-3.5 min-[720px]:flex-nowrap min-[720px]:gap-4 min-[720px]:py-4 min-[720px]:pr-4 min-[720px]:pl-[18px]",
        entry.watched
          ? "border-(--accent-line) bg-(--cover-wash)"
          : "border-border bg-surface shadow-(--shadow-entry)",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-[14px] [&_svg]:size-5",
          entry.watched
            ? "bg-accent text-on-accent"
            : position
              ? "bg-(--cover-glow) text-accent-hover ring-1 ring-(--accent-line) ring-inset [&_svg]:fill-current"
              : "bg-hover text-muted",
        )}
      >
        {entry.watched ? (
          <DoneIcon />
        ) : entry.skipped ? (
          <SkipIcon />
        ) : position ? (
          <BookmarkIcon />
        ) : (
          <ClockIcon />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p title={title} className="min-w-0 text-[15.5px] font-bold">
          <Marquee>{title}</Marquee>
        </p>
        <p className="mt-0.5 min-w-0 text-[13px] text-muted">
          <Marquee>{details}</Marquee>
        </p>
        {entry.note && (
          <p className="mt-1 line-clamp-2 text-caption break-words whitespace-pre-line text-secondary italic">
            {entry.note}
          </p>
        )}
      </div>
      <div className="text-[13px] text-muted max-[720px]:order-1 max-[720px]:w-full min-[720px]:w-[200px] min-[720px]:shrink-0 xl:w-[270px]">
        {entry.watched ? (
          <p>
            {when ? (
              <>
                {Done} <b className="font-semibold text-primary">{when}</b>
              </>
            ) : (
              `${Done}, date not recorded`
            )}
          </p>
        ) : entry.skipped ? (
          <p>Skipped. Unskip it to mark it watched.</p>
        ) : position ? (
          <>
            <p className="flex justify-between gap-2 text-[12.5px]">
              <span>
                Stopped at{" "}
                <b className="font-semibold text-primary">
                  {duration(position)}
                </b>
              </span>
              {runtime && <span>of {duration(runtime)}</span>}
            </p>
            {runtime && (
              // The words above already say this to a screen reader.
              <span
                aria-hidden="true"
                className="mt-1.5 block h-2 overflow-hidden rounded-full bg-selected"
              >
                <span
                  className="block h-full rounded-full bg-accent"
                  style={{ width: `${(position / runtime) * 100}%` }}
                />
              </span>
            )}
          </>
        ) : (
          <p className="line-clamp-2">
            Not started yet. Use ⋯ to set where you stopped.
          </p>
        )}
      </div>
      {entry.watched ? (
        <button
          type="button"
          aria-label={`Unmark ${done}: ${title}`}
          onClick={onToggle}
          className={cn(
            BUTTON,
            "bg-surface text-primary ring-1 ring-(--accent-line) ring-inset hover:bg-raised",
          )}
        >
          Unmark {done}
        </button>
      ) : entry.skipped ? (
        <button
          type="button"
          aria-label={`Unskip: ${title}`}
          onClick={onUnskip}
          className={cn(
            BUTTON,
            "bg-surface text-primary ring-1 ring-border ring-inset hover:bg-raised",
          )}
        >
          Unskip
        </button>
      ) : (
        <MarkButton
          type="movie"
          onMark={onToggle}
          label={`Mark ${done}: ${title}`}
          primary
          size="card"
          className="shrink-0 max-[720px]:order-last min-[720px]:w-[188px]"
        />
      )}
      {menu}
    </div>
  );
}
