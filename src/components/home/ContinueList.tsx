"use client";

import type { ReactNode } from "react";
import { Poster } from "@/components/media/Poster";
import { Marquee } from "@/components/ui/Marquee";
import { ListStatusPill } from "@/components/ui/ListStatusPill";
import type { Status } from "@/lib/status";

export interface ContinueRow {
  key: string;
  posterUrl?: string;
  title: string;
  /** The line under the title: where you are up to, and when. */
  detail: string;
  status: Status;
  onOpen: () => void;
  /** A button at the end of the row, such as marking the next entry. */
  action?: ReactNode;
}

/**
 * The "Pick up where you left off" titles as rows, for the list view: the
 * poster, the name with where you are up to, the status, and the same button
 * as the cards.
 */
export function ContinueList({
  rows,
  label,
}: {
  rows: ContinueRow[];
  /** What the list is, for screen readers: the section's heading. */
  label: string;
}) {
  return (
    <ul aria-label={label} className="flex flex-col gap-2">
      {rows.map((row) => (
        <li
          key={row.key}
          className="flex items-center gap-3 rounded-md border border-border bg-surface p-2 pr-2.5 shadow-sm transition-[border-color,box-shadow] duration-(--dur-fast) ease-(--ease) hover:border-accent/30 hover:shadow-(--shadow-category-hover) motion-reduce:transition-none"
        >
          <button
            type="button"
            onClick={row.onOpen}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5 rounded-md text-left outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]"
          >
            <Poster
              id={row.key}
              title={row.title}
              src={row.posterUrl}
              className="aspect-auto h-14 w-10 shrink-0 rounded-sm text-caption shadow-sm"
            />
            <span className="min-w-0 flex-1">
              <Marquee className="text-[0.9375rem] font-semibold tracking-tight">
                {row.title}
              </Marquee>
              <span className="mt-0.5 block truncate text-[0.8125rem] text-secondary">
                {row.detail}
              </span>
            </span>
          </button>
          <span className="hidden min-[720px]:block">
            <ListStatusPill status={row.status} />
          </span>
          {row.action}
        </li>
      ))}
    </ul>
  );
}
