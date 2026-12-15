"use client";

import type { ReactNode } from "react";
import { DeckCover } from "@/components/shared-groups/DeckCover";
import { LayersIcon } from "@/components/ui/icons";
import { StatusPill } from "@/components/ui/StatusPill";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";
import { STATUS_LABEL, statusOf } from "@/lib/status";
import { viewToHash } from "@/lib/viewUrl";
import type { MediaItem } from "@/types/media";
import { CopiedMark, SharedMark } from "./SharedMark";

export interface GroupEntry {
  id: string;
  name: string;
  /** Every title in the group, so its card reflects the whole group. */
  items: MediaItem[];
}

/** One card for each group, which opens the group's own page. */
export function GroupGrid({
  groups,
  leading,
}: {
  groups: GroupEntry[];
  /** A first cell before the groups, such as the New group tile. */
  leading?: ReactNode;
}) {
  const { showView } = useView();
  const { shares, follows, followers, unlisted } = useLibrary();

  return (
    <ul
      aria-label="Groups"
      className="grid grid-cols-2 items-start gap-x-3.5 gap-y-5 sm:grid-cols-[repeat(auto-fill,minmax(160px,1fr))] sm:gap-x-[22px] sm:gap-y-7"
    >
      {leading && <li className="min-w-0">{leading}</li>}
      {groups.map(({ id, name, items }) => {
        const view = { name: "group", id } as const;
        const done = items.filter(
          (item) => statusOf(item.entries) === "done",
        ).length;
        const status = statusOf(items.flatMap((item) => item.entries));
        const titles = `${items.length} ${items.length === 1 ? "title" : "titles"}`;
        const solo = items.length === 1;
        const shared = Boolean(shares[id]);
        const copied = !shared && Boolean(follows[id]);
        return (
          <li key={id} className="min-w-0">
            <a
              href={viewToHash(view)}
              onClick={(event) => {
                // Modified clicks open as links.
                if (
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey ||
                  event.button !== 0
                )
                  return;
                event.preventDefault();
                showView(view);
              }}
              aria-label={`${name}, ${titles}, ${done} done, ${STATUS_LABEL[status]}${shared ? `, shared${unlisted[id] ? "" : `, ${followers[id] ?? 0} following`}` : ""}${copied ? ", copied from a shared group" : ""}`}
              className="group block outline-none"
            >
              <span className="relative block">
                <DeckCover covers={items} />
                {shared && (
                  <SharedMark
                    followers={unlisted[id] ? undefined : (followers[id] ?? 0)}
                    className="absolute top-[9px] left-[9px] z-10 size-7 rounded-[9px] shadow-(--shadow-deck-pill) [&_svg]:size-[18px]"
                  />
                )}
                {copied && (
                  <CopiedMark className="absolute top-[9px] left-[9px] z-10 size-7 rounded-[9px] shadow-(--shadow-deck-pill) [&_svg]:size-[16px]" />
                )}
                {!solo && (
                  <span
                    aria-hidden="true"
                    className="absolute top-[9px] right-[9px] z-10 inline-flex h-[26px] items-center gap-1 rounded-full bg-(--deck-badge) px-[9px] text-xs font-bold text-(--lightbox-fg) backdrop-blur-[4px] [&_svg]:size-[13px]"
                  >
                    <LayersIcon />
                    {items.length}
                  </span>
                )}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute z-10 flex",
                    solo ? "bottom-2.5 left-2.5" : "bottom-2 left-2",
                  )}
                >
                  <StatusPill
                    status={status}
                    className={cn(
                      "h-[26px] border-0 shadow-(--shadow-deck-pill)",
                      status === "progress" &&
                        "bg-(--pill-bg-solid) text-(--pill-ink)",
                      status === "new" &&
                        "bg-(--pill-bg) text-(--pill-ink-muted)",
                    )}
                  />
                </span>
              </span>
              <span aria-hidden="true" className="mt-2.5 block px-0.5">
                <span className="line-clamp-2 text-[14.5px] leading-5 font-semibold break-words text-primary">
                  {name}
                </span>
                <span className="mt-0.5 block text-[12.5px] text-muted">
                  {titles} ·{" "}
                  <b className="font-semibold text-secondary">{done} done</b>
                </span>
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
