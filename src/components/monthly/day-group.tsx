"use client";

import type { ReactNode } from "react";
import { Poster } from "@/components/media/Poster";
import { BookmarkIcon, DoneIcon, FolderIcon } from "@/components/ui/icons";
import { Marquee } from "@/components/ui/Marquee";
import { cn } from "@/lib/cn";
import { typeInfo, typeLabel } from "@/lib/mediaTypes";
import { dayHeading, type MonthTitle } from "@/lib/monthly";
import { progressLabel } from "@/lib/progressLabel";
import { TypeIcon } from "@/components/ui/type-icon";

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

/** A day's title: "Today  Wednesday, Dec 2", a dotted line and how many. */
export function DayHeader({ day, count }: { day: string; count: number }) {
  const { name, detail } = dayHeading(day);
  return (
    <div className="flex items-baseline gap-2.5">
      <h2 className="shrink-0 text-body font-bold">{name}</h2>
      <span className="shrink-0 text-[0.8125rem] text-secondary">{detail}</span>
      <span
        aria-hidden="true"
        className="min-w-4 flex-1 translate-y-[-3px] border-b border-dotted border-border"
      />
      <span className="shrink-0 text-[0.8125rem] text-muted">
        {plural(count, "title", "titles")}
      </span>
    </div>
  );
}

/** Where it stands: a pill with a bookmark and "Ch. 19", or a solid "Done". */
function StatusPill({ done, text }: { done: boolean; text: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[0.8125rem] font-semibold [&_svg]:size-3.5",
        done
          ? "bg-(--success) text-(--on-success)"
          : "bg-accent-soft text-accent-hover",
      )}
    >
      {done ? <DoneIcon /> : <BookmarkIcon />}
      {text}
    </span>
  );
}

/** One title marked on a day, as a card row: cover, name, type and where it stands. */
export function MonthRow({
  entry,
  group,
  onOpen,
  actions,
}: {
  entry: MonthTitle;
  /** The names of the groups it is in, if any; each is shown with its icon. */
  group?: string | string[];
  onOpen: () => void;
  actions?: ReactNode;
}) {
  const { item, count } = entry;
  const unit = typeInfo(item.type).unit;
  const progress = progressLabel(item);
  const names = group ? [group].flat() : [];
  const marked = unit ? plural(count, unit, `${unit}s`) : "watched";
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex w-full items-center gap-3.5 rounded-md border border-border bg-surface py-2 pr-3.5 pl-2.5 text-left shadow-sm transition-[translate,border-color,box-shadow] duration-150 ease-out outline-none hover:-translate-y-px hover:border-accent/30 hover:shadow-(--shadow-category-hover) focus-visible:shadow-(--shadow-add-focus) motion-reduce:transition-colors motion-reduce:hover:translate-y-0"
    >
      <Poster
        id={item.id}
        title={item.title}
        src={item.posterUrl}
        className="aspect-auto h-14 w-10 rounded-sm text-caption"
      />
      <span className="min-w-0 flex-1">
        <span className="block min-w-0 text-body font-semibold">
          <Marquee>{item.title}</Marquee>
        </span>
        <span className="mt-0.5 flex items-center gap-1.5 text-[0.8125rem] text-secondary">
          <span
            aria-hidden="true"
            className="shrink-0 text-muted [&_svg]:size-3.5"
          >
            <TypeIcon type={item.type} />
          </span>
          <span className="min-w-0">
            <Marquee>
              {[typeLabel(item.type), marked].filter(Boolean).join(" · ")}
            </Marquee>
          </span>
        </span>
        {names.length > 0 && (
          // One line; when the groups are wider than the row they slide.
          <Marquee className="mt-0.5 text-[0.8125rem] text-muted">
            <span className="inline-flex items-center gap-2.5">
              {names.map((name) => (
                <span
                  key={name}
                  className="inline-flex items-center gap-1 [&_svg]:size-3.5"
                >
                  <FolderIcon />
                  <span className="text-secondary">{name}</span>
                </span>
              ))}
            </span>
          </Marquee>
        )}
      </span>
      {/* Where All Library has its status: a column of one width, so the pills
          line up. Narrow, they sit against the right edge. */}
      <span className="flex shrink-0 justify-end min-[900px]:w-32 min-[900px]:justify-start">
        <StatusPill done={progress.done} text={progress.text} />
      </span>
      {actions}
    </button>
  );
}
