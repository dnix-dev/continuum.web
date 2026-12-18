"use client";

import type { MouseEvent, ReactNode } from "react";
import { ContinueTile } from "@/components/home/ContinueTile";
import { PickCircle } from "@/components/home/PickCircle";
import { Poster } from "@/components/media/Poster";
import { Marquee } from "@/components/ui/Marquee";
import { cn } from "@/lib/cn";

export interface ContinueRow {
  key: string;
  posterUrl?: string;
  title: string;
  /** The chip before the line under the title, such as "Manga". */
  type: string;
  /** What happened last, such as "Last read Ch. 96", or "Added". */
  activity: string;
  /** How long ago that was. */
  when?: string;
  /** What is next, once under way; the tile says "Not started" without it. */
  upNext?: string;
  /** Nothing left to mark. */
  done?: boolean;
  href: string;
  onOpen: () => void;
  /** The button at the end of the row, marking the next entry. */
  action?: ReactNode;
  /** Set while rows are being picked: a press picks instead of opening. */
  picked?: boolean;
  /** Ends a long title with an ellipsis instead of letting it slide. */
  clipTitle?: boolean;
}

/**
 * The dashboard's titles as rows, for the list view: the poster, the name with
 * what happened last, what is next, and the button marking it. The whole row
 * opens the title; on a phone the tile and button take a second line.
 */
export function ContinueList({
  rows,
  label,
}: {
  rows: ContinueRow[];
  /** What the list is, for screen readers: the section's heading. */
  label: string;
}) {
  const open = (event: MouseEvent, row: ContinueRow) => {
    // A new tab or window is left to the browser.
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    row.onOpen();
  };

  return (
    <ul aria-label={label} className="flex flex-col gap-2">
      {rows.map((row) => (
        <li
          key={row.key}
          className={cn(
            "group relative flex flex-wrap items-center gap-x-3 gap-y-2.5 rounded-lg border border-border bg-surface p-3 shadow-(--shadow-entry) transition-[border-color,box-shadow] duration-(--dur-fast) ease-(--ease) focus-within:border-(--accent-line) focus-within:shadow-(--shadow-entry-hover) hover:border-(--accent-line) hover:shadow-(--shadow-entry-hover) motion-reduce:transition-none min-[720px]:h-[84px] min-[720px]:flex-nowrap min-[720px]:gap-4 min-[720px]:py-0 min-[720px]:pr-4",
            // A picked row is outlined all round.
            row.picked &&
              "border-(--accent-line) bg-accent-soft shadow-(--shadow-entry-hover)",
          )}
        >
          {row.picked === undefined ? (
            <>
              {/* Stretched over the row, beside the button and never round it. */}
              <a
                href={row.href}
                onClick={(event) => open(event, row)}
                aria-label={`${row.title}, ${
                  row.upNext
                    ? `up next ${row.upNext}`
                    : row.done
                      ? "done"
                      : "not started"
                }`}
                className="absolute inset-0 rounded-lg outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]"
              />
            </>
          ) : (
            <button
              type="button"
              role="checkbox"
              aria-checked={row.picked}
              aria-label={`Select ${row.title}`}
              title={row.title}
              onClick={row.onOpen}
              className="absolute inset-0 z-10 cursor-pointer rounded-lg outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]"
            />
          )}
          {row.picked !== undefined && <PickCircle checked={row.picked} />}
          <Poster
            id={row.key}
            title={row.title}
            src={row.posterUrl}
            className={cn(
              "aspect-auto h-[66px] w-11 shrink-0 rounded-[10px] text-caption shadow-(--shadow-poster-row) min-[720px]:h-[68px] min-[720px]:w-[46px]",
              row.picked && "shadow-(--shadow-picked)",
            )}
          />
          <div className="min-w-0 flex-1">
            <p
              title={row.title}
              className={cn(
                "min-w-0 text-[15.5px] leading-[21px] font-bold",
                row.clipTitle && "truncate",
                row.picked && "text-(--accent-strong)",
              )}
            >
              {row.clipTitle ? row.title : <Marquee>{row.title}</Marquee>}
            </p>
            <p className="mt-[3px] flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] leading-[18px] text-muted min-[720px]:flex-nowrap min-[720px]:whitespace-nowrap">
              <span className="inline-flex h-[22px] shrink-0 items-center rounded-[7px] bg-hover px-2 text-[12px] font-semibold whitespace-nowrap text-secondary">
                {row.type}
              </span>
              <span className="min-w-0 max-[720px]:order-last max-[720px]:basis-full min-[720px]:truncate">
                {row.activity}
              </span>
              {row.when && (
                <>
                  <span
                    aria-hidden="true"
                    className="size-[3px] shrink-0 rounded-full bg-muted/50"
                  />
                  <span className="shrink-0">{row.when}</span>
                </>
              )}
            </p>
          </div>
          <div className="flex w-full items-center gap-2 min-[720px]:w-auto min-[720px]:shrink-0 min-[720px]:gap-4">
            <ContinueTile upNext={row.upNext} done={row.done} />
            {row.picked === undefined ? (
              row.action
            ) : (
              // Kept, unused, so the row does not change shape.
              <div inert className="contents *:opacity-45">
                {row.action}
              </div>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
