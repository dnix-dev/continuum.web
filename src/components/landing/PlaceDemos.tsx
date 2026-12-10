// The two little screens of "Your place stays with you". Their content is
// written here: they are pictures, and only the cover art comes from outside.
import type { ReactNode } from "react";
import { ArrowRightIcon, TvOffIcon } from "@/components/ui/icons";
import { StatusMark } from "@/components/ui/StatusMark";
import { StatusPill } from "@/components/ui/StatusPill";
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

export function RemovedDemo({ poster }: { poster?: string }) {
  return (
    <Panel label="Example: Signal has been removed from a streaming service. Your progress is saved at 14 of 16 episodes, and episode 15 is next.">
      <div className={ROW}>
        <Cover
          src={poster}
          colour="var(--demo-signal)"
          className="h-[46px] w-[34px] rounded-sm"
        />
        <Words title="Signal" line="Left off at S1 · E14" />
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
            <span className="block h-full w-[88%] rounded-[3px] bg-accent" />
          </span>
        </span>
        <span className="shrink-0 text-[13px] font-semibold text-secondary tabular-nums">
          14 / 16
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
            S1 · E15
          </span>
        </span>
      </div>
    </Panel>
  );
}

const CHAPTERS = [
  { chapter: "Ch. 70", line: "Last ticked", state: "done" },
  { chapter: "Ch. 71", line: "Solo Leveling: Ragnarok", state: "progress" },
  { chapter: "Ch. 72", line: "Not started", state: "new" },
] as const;

export function DownloadsDemo() {
  return (
    <Panel label="Example: chapter 70 was the last ticked and 71 is ongoing. Chapter 72 is not started.">
      {CHAPTERS.map(({ chapter, line, state }) => (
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
