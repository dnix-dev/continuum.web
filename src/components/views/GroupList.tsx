"use client";

import type { ReactNode } from "react";
import { CoverStack } from "@/components/library/cover-stack";
import { ListStatusPill } from "@/components/ui/ListStatusPill";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";
import { statusOf } from "@/lib/status";
import { viewToHash } from "@/lib/viewUrl";
import type { GroupEntry } from "./GroupGrid";
import { CopiedMark, SharedMark } from "./SharedMark";
import { Marquee } from "@/components/ui/Marquee";

// The columns, as the library's list has them: the title takes what is left,
// then the number of titles, how many are done and the status. Under 900px only
// the title and the status remain, with the rest as a line under the title.
const COLUMNS =
  "grid-cols-[minmax(0,1fr)_auto] min-[900px]:grid-cols-[minmax(0,1fr)_130px_110px_128px]";

/** Every group as a row with real columns, the same as the library's list. */
export function GroupList({
  groups,
  leading,
}: {
  groups: GroupEntry[];
  /** A first row before the groups, such as the New group tile. */
  leading?: ReactNode;
}) {
  const { showView } = useView();
  const { shares, follows, followers, unlisted } = useLibrary();

  return (
    <div>
      {/* Decorative: the rows say the same in their own names. */}
      <div
        aria-hidden="true"
        className={cn(
          "mt-1 mb-2 hidden gap-x-4 pr-3.5 pl-[68px] text-[0.71875rem] font-bold tracking-[0.07em] text-muted uppercase min-[900px]:grid",
          COLUMNS,
        )}
      >
        <span>Group</span>
        <span>Titles</span>
        <span>Done</span>
        <span>Status</span>
      </div>
      <ul aria-label="Groups" className="flex flex-col gap-2">
        {leading && <li>{leading}</li>}
        {groups.map(({ id, name, items }) => {
          const view = { name: "group", id } as const;
          const done = items.filter(
            (item) => statusOf(item.entries) === "done",
          ).length;
          const count = `${items.length} ${items.length === 1 ? "title" : "titles"}`;
          return (
            <li key={id}>
              <a
                href={viewToHash(view)}
                onClick={(event) => {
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
                aria-label={[
                  name,
                  count,
                  `${done} done`,
                  shares[id] &&
                    `shared${unlisted[id] ? "" : `, ${followers[id] ?? 0} following`}`,
                  !shares[id] && follows[id] && "copied from a shared group",
                ]
                  .filter(Boolean)
                  .join(", ")}
                className={cn(
                  "group grid items-center gap-x-4 rounded-md border border-border bg-surface py-2 pr-3.5 pl-2.5 shadow-sm outline-none",
                  "transition-[border-color,box-shadow] duration-150 ease-out",
                  "hover:border-(--accent-line) hover:shadow-(--shadow-entry-hover)",
                  "focus-visible:shadow-(--shadow-add-focus)",
                  "motion-reduce:transition-colors",
                  COLUMNS,
                )}
              >
                <span
                  aria-hidden="true"
                  className="flex min-w-0 items-center gap-3.5"
                >
                  {/* A fixed width, so the titles line up; one or two covers sit
                      centred in it. The mark keeps to its right edge, so it lines
                      up down the list however many covers there are. */}
                  <span className="relative flex w-[96px] shrink-0 justify-center">
                    <CoverStack
                      items={items}
                      className="h-14 w-10 rounded-sm [&:not(:first-child)]:-ml-[27px]"
                    />
                    {!shares[id] && follows[id] && (
                      <CopiedMark className="absolute -top-1 -right-1.5 z-10 size-6 rounded-[8px] shadow-(--shadow-deck-pill) [&_svg]:size-3.5" />
                    )}
                    {shares[id] && (
                      <SharedMark
                        followers={
                          unlisted[id] ? undefined : (followers[id] ?? 0)
                        }
                        className="absolute -top-1 -right-1.5 z-10 size-6 rounded-[8px] shadow-(--shadow-deck-pill) [&_svg]:size-4"
                      />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block min-w-0 text-[0.9375rem] font-semibold tracking-tight">
                      <Marquee>{name}</Marquee>
                    </span>
                    {/* Narrow: the columns' words, as one line. */}
                    <span className="mt-0.5 block min-w-0 text-[0.8125rem] text-secondary min-[900px]:hidden">
                      <Marquee>
                        {count} · {done} done
                      </Marquee>
                    </span>
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="hidden text-[0.84375rem] text-secondary tabular-nums min-[900px]:block"
                >
                  {count}
                </span>
                <span
                  aria-hidden="true"
                  className="hidden text-[0.84375rem] text-secondary tabular-nums min-[900px]:block"
                >
                  {done} done
                </span>
                <span
                  aria-hidden="true"
                  className="justify-self-start max-[900px]:justify-self-end"
                >
                  <ListStatusPill
                    status={statusOf(items.flatMap((item) => item.entries))}
                  />
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
