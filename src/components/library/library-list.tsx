"use client";

import { Poster } from "@/components/media/Poster";
import {
  BookmarkIcon,
  DoneIcon,
  ClockIcon,
  FolderIcon,
} from "@/components/ui/icons";
import { TypeIcon } from "@/components/ui/type-icon";
import { cn } from "@/lib/cn";
import { typeLabel } from "@/lib/mediaTypes";
import { STATUS_LABEL, statusOf, type Status } from "@/lib/status";
import { viewToHash } from "@/lib/viewUrl";
import type { MediaItem } from "@/types/media";

// The columns, so the header and every row line up exactly: the title takes
// what is left, then type, year, group and status. Under 900px only the title
// and the status remain, with the rest as a line under the title.
const COLUMNS =
  "grid-cols-[minmax(0,1fr)_auto] min-[900px]:grid-cols-[minmax(0,1fr)_130px_64px_170px_128px]";

const STATUS = {
  done: {
    text: STATUS_LABEL.done,
    icon: <DoneIcon />,
    style:
      "bg-accent text-on-accent shadow-[inset_0_1px_0_rgb(255_255_255/0.22)]",
  },
  progress: {
    text: STATUS_LABEL.progress,
    icon: <BookmarkIcon />,
    style: "border border-accent/25 bg-accent-soft text-accent-hover",
  },
  new: {
    text: STATUS_LABEL.new,
    icon: <ClockIcon />,
    style: "bg-hover text-secondary",
  },
} satisfies Record<
  Status,
  { text: string; icon: React.ReactNode; style: string }
>;

/** Where a title stands, always in words: Done, Ongoing or Not started. */
function StatusPill({ status }: { status: Status }) {
  const { text, icon, style } = STATUS[status];
  return (
    <span
      className={cn(
        "inline-flex h-[30px] items-center gap-1.5 rounded-full px-3 text-[0.8125rem] font-semibold whitespace-nowrap max-[480px]:px-2 [&_svg]:size-3.5",
        style,
      )}
    >
      <span aria-hidden="true">{icon}</span>
      {/* Words go on very narrow screens; the link's name still says them. */}
      <span className="max-[480px]:sr-only">{text}</span>
    </span>
  );
}

/**
 * Every title as a card row with real columns: Title, Type, Year, Group and
 * Status, so the width carries information and a column can be read down. Each
 * row is one link to the title.
 */
export function LibraryList({
  items,
  groups,
  onOpen,
}: {
  items: MediaItem[];
  groups: Record<string, string>;
  onOpen: (item: MediaItem) => void;
}) {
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
        <span>Title</span>
        <span>Type</span>
        <span>Year</span>
        <span>Group</span>
        <span>Status</span>
      </div>
      <ul aria-label="Library titles" className="flex flex-col gap-2">
        {items.map((item) => {
          const status = statusOf(item.entries);
          const group = item.groupId ? groups[item.groupId] : undefined;
          const type = typeLabel(item.type);
          return (
            <li key={item.id}>
              <a
                href={viewToHash({ name: "media", id: item.id })}
                onClick={(event) => {
                  if (
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.button !== 0
                  )
                    return;
                  event.preventDefault();
                  onOpen(item);
                }}
                aria-label={[
                  item.title,
                  type,
                  item.year,
                  group && `in ${group}`,
                  STATUS[status].text,
                ]
                  .filter(Boolean)
                  .join(", ")}
                className={cn(
                  "group grid items-center gap-x-4 rounded-md border border-border bg-surface py-2 pr-3.5 pl-2.5 shadow-sm outline-none",
                  "transition-[translate,border-color,box-shadow] duration-150 ease-out",
                  "hover:-translate-y-px hover:border-accent/30 hover:shadow-(--shadow-category-hover)",
                  "focus-visible:shadow-(--shadow-add-focus)",
                  "motion-reduce:transition-colors motion-reduce:hover:translate-y-0",
                  COLUMNS,
                )}
              >
                <span
                  aria-hidden="true"
                  className="flex min-w-0 items-center gap-3.5"
                >
                  <Poster
                    id={item.id}
                    title={item.title}
                    src={item.posterUrl}
                    className="aspect-auto h-14 w-10 rounded-sm text-caption shadow-sm"
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-[0.9375rem] font-semibold tracking-tight">
                      {item.title}
                    </span>
                    {/* Narrow: what the columns would say, as one line. */}
                    <span className="mt-0.5 flex items-center gap-1.5 text-[0.8125rem] text-secondary min-[900px]:hidden">
                      <span className="shrink-0 text-muted [&_svg]:size-3.5">
                        <TypeIcon type={item.type} />
                      </span>
                      <span className="truncate">
                        {[type, item.year, group].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="hidden items-center gap-2 text-[0.84375rem] text-secondary min-[900px]:flex"
                >
                  <span className="shrink-0 text-muted [&_svg]:size-[15px]">
                    <TypeIcon type={item.type} />
                  </span>
                  <span className="truncate">{type}</span>
                </span>
                <span
                  aria-hidden="true"
                  className="hidden text-[0.84375rem] text-secondary tabular-nums min-[900px]:block"
                >
                  {item.year ?? <span className="text-border">—</span>}
                </span>
                <span
                  aria-hidden="true"
                  className="hidden min-w-0 min-[900px]:block"
                >
                  {group ? (
                    <span className="inline-flex h-[26px] max-w-full items-center gap-1.5 rounded-full bg-hover pr-2.5 pl-2 text-[0.78125rem] font-medium text-secondary [&_svg]:size-[13px]">
                      <FolderIcon />
                      <span className="truncate">{group}</span>
                    </span>
                  ) : (
                    <span className="text-border">—</span>
                  )}
                </span>
                <span
                  aria-hidden="true"
                  className="justify-self-start max-[899px]:justify-self-end"
                >
                  <StatusPill status={status} />
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
