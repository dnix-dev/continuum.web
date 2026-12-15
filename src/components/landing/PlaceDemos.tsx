// The two little screens of "Your place stays with you". Their content is
// written here: they are pictures, and only the cover art comes from outside.
import type { ReactNode } from "react";
import { ArrowRightIcon, TvOffIcon } from "@/components/ui/icons";
import { StatusMark } from "@/components/ui/StatusMark";
import { StatusPill } from "@/components/ui/StatusPill";
import type { SampleReader, SampleSeries } from "@/lib/landingData";
import { Cover } from "./PreviewCard";

/** The tinted panel at the foot of a card, read out as one picture. */
function Panel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="img"
      aria-label={label}
      className="mt-auto flex flex-col gap-2 rounded-[16px] bg-hover p-3 select-none"
    >
      {children}
    </div>
  );
}

const ROW =
  "flex min-h-14 items-center gap-3 rounded-md border border-border bg-surface p-3";

function Words({ title, line }: { title: string; line: string }) {
  return (
    <span className="min-w-0 flex-1 break-words">
      <span className="block text-[14px] font-semibold text-primary">
        {title}
      </span>
      <span className="block text-[12.5px] text-muted">{line}</span>
    </span>
  );
}

function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex h-[26px] shrink-0 items-center gap-1.5 rounded-full bg-hover px-2.5 text-[12px] font-semibold text-secondary [&_svg]:size-3.5">
      {children}
    </span>
  );
}

export function RemovedDemo({
  poster,
  series,
}: {
  poster?: string;
  /** A real series from this week's list; Signal, written here, if none came. */
  series?: SampleSeries;
}) {
  const title = series?.title ?? "Signal";
  const season = series?.season ?? 1;
  const total = series?.total ?? 16;
  // Two episodes short of the end of the season.
  const done = series ? total - 2 : 14;
  return (
    <Panel
      label={`Example: ${title} has been removed from a streaming service. Your progress is saved at ${done} of ${total} episodes, and episode ${done + 1} is next.`}
    >
      <div className={ROW}>
        <Cover
          src={series?.poster ?? poster}
          colour="var(--demo-signal)"
          className="h-[46px] w-[34px] rounded-sm"
        />
        <Words title={title} line={`Left off at S${season} · E${done}`} />
        <Pill>
          <TvOffIcon />
          Removed
        </Pill>
      </div>
      <div className={ROW}>
        <span className="min-w-0 flex-1">
          <span className="block text-[13.5px] font-semibold text-primary">
            Progress saved
          </span>
          <span className="mt-1.5 block h-1.5 overflow-hidden rounded-[3px] bg-selected">
            <span
              className="block h-full rounded-[3px] bg-accent"
              style={{ width: `${Math.round((done / total) * 100)}%` }}
            />
          </span>
        </span>
        <span className="shrink-0 text-[13px] font-semibold text-secondary tabular-nums">
          {done} / {total}
        </span>
      </div>
      <div className="flex min-h-12 items-center gap-2.5 rounded-md bg-done px-3 py-1.5 shadow-[inset_0_0_0_1px_var(--bord)]">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-sm bg-surface text-accent shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-4">
          <ArrowRightIcon />
        </span>
        <span>
          <span className="block text-[10.5px] font-bold tracking-[0.08em] text-(--accent-strong) uppercase">
            Up next
          </span>
          <span className="block text-[14px] leading-tight font-semibold text-primary">
            S{season} · E{done + 1}
          </span>
        </span>
      </div>
    </Panel>
  );
}

export function DownloadsDemo({ reader }: { reader?: SampleReader }) {
  // The written example, or the card's comic: the last chapter ticked, the one
  // being read, and the one after.
  const at = reader ? reader.done : 71;
  const name = reader?.title ?? "Solo Leveling: Ragnarok";
  const chapters = [
    { chapter: `Ch. ${at - 1}`, line: "Last ticked", state: "done" },
    { chapter: `Ch. ${at}`, line: name, state: "progress" },
    { chapter: `Ch. ${at + 1}`, line: "Not started", state: "new" },
  ] as const;
  return (
    <Panel
      label={`Example: chapter ${at - 1} was the last ticked and ${at} is ongoing. Chapter ${at + 1} is not started.`}
    >
      {chapters.map(({ chapter, line, state }) => (
        <div key={chapter} className={ROW}>
          {/* The app's own marks: done, ongoing, not started. */}
          <StatusMark status={state} size="sm" />
          <Words title={chapter} line={line} />
          {/* The app's own pills: Done filled, Ongoing outlined. */}
          {state !== "new" && <StatusPill status={state} size="md" />}
        </div>
      ))}
    </Panel>
  );
}
