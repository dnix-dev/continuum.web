"use client";

import { SourceMark } from "@/components/media/SourceChip";
import { Marquee } from "@/components/ui/Marquee";
import { Poster } from "@/components/media/Poster";
import { FolderIcon } from "@/components/ui/icons";
import { ListStatusPill } from "@/components/ui/ListStatusPill";
import { TypeIcon } from "@/components/ui/type-icon";
import { cn } from "@/lib/cn";
import { groupsOf } from "@/lib/membership";
import { typeLabel } from "@/lib/mediaTypes";
import { ENTRY_STATUS_LABEL, titleStatus } from "@/lib/status";
import { viewToHash } from "@/lib/viewUrl";
import type { MediaItem } from "@/types/media";

// The columns, so the header and every row line up exactly: the title takes
// what is left, then type, year, group and status. Under 900px only the title
// and the status remain, with the rest as a line under the title.
const COLUMNS =
  "grid-cols-[minmax(0,1fr)_auto] min-[900px]:grid-cols-[minmax(0,1fr)_130px_64px_170px_128px]";
// A category's page is all one type, so the type column gives way to the group.
const COLUMNS_NO_TYPE =
  "grid-cols-[minmax(0,1fr)_auto] min-[900px]:grid-cols-[minmax(0,1fr)_64px_220px_128px]";

/**
 * Every title as a card row with real columns: Title, Type, Year, Group and
 * Status, so the width carries information and a column can be read down. Each
 * row is one link to the title.
 */
export function LibraryList({
  items,
  groups,
  onOpen,
  hideType = false,
  hideSource = false,
}: {
  items: MediaItem[];
  groups: Record<string, string>;
  onOpen: (item: MediaItem) => void;
  /** Leaves the type out, for a page of one type. */
  hideType?: boolean;
  /** Leaves out the logo of where each is watched or read. */
  hideSource?: boolean;
}) {
  const columns = hideType ? COLUMNS_NO_TYPE : COLUMNS;
  return (
    <div>
      {/* Decorative: the rows say the same in their own names. */}
      <div
        aria-hidden="true"
        className={cn(
          "mt-1 mb-2 hidden gap-x-4 pr-3.5 pl-[68px] text-[0.71875rem] font-bold tracking-[0.07em] text-muted uppercase min-[900px]:grid",
          columns,
        )}
      >
        <span>Title</span>
        {!hideType && <span>Type</span>}
        <span>Year</span>
        <span>Group</span>
        <span>Status</span>
      </div>
      <ul aria-label="Library titles" className="flex flex-col gap-2">
        {items.map((item) => {
          const status = titleStatus(item);
          const names = groupsOf(item)
            .map((id) => groups[id])
            .filter(Boolean);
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
                  names.length > 0 && `in ${names.join(", ")}`,
                  ENTRY_STATUS_LABEL[status],
                ]
                  .filter(Boolean)
                  .join(", ")}
                className={cn(
                  "group grid items-center gap-x-4 rounded-md border border-border bg-surface py-2 pr-3.5 pl-2.5 shadow-sm outline-none",
                  "transition-[border-color,box-shadow] duration-150 ease-out",
                  "hover:border-(--accent-line) hover:shadow-(--shadow-entry-hover)",
                  "focus-visible:shadow-(--shadow-add-focus)",
                  "motion-reduce:transition-colors",
                  columns,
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
                    <Marquee className="text-[0.9375rem] font-semibold tracking-tight max-[899.98px]:text-[0.84375rem]">
                      {item.title}
                    </Marquee>
                    {/* Narrow: what the columns would say, under the title. */}
                    <span className="mt-0.5 flex flex-col gap-0.5 text-[0.8125rem] text-secondary min-[900px]:hidden">
                      <span className="flex items-center gap-1.5">
                        <span className="min-w-0">
                          <Marquee>
                            {[hideType ? undefined : type, item.year]
                              .filter(Boolean)
                              .join(" · ")}
                          </Marquee>
                        </span>
                        {!hideSource && <SourceMark source={item.source} />}
                      </span>
                      {/* The groups on their own line, each with its folder icon. */}
                      {names.length > 0 && (
                        <Marquee>
                          <span className="inline-flex items-center gap-2.5">
                            {names.map((name) => (
                              <span
                                key={name}
                                className="inline-flex items-center gap-1 text-muted [&_svg]:size-3"
                              >
                                <FolderIcon />
                                <span className="text-secondary">{name}</span>
                              </span>
                            ))}
                          </span>
                        </Marquee>
                      )}
                    </span>
                  </span>
                </span>
                {!hideType && (
                  <span
                    aria-hidden="true"
                    className="hidden items-center gap-2 text-[0.84375rem] text-secondary min-[900px]:flex"
                  >
                    <span className="shrink-0 text-muted [&_svg]:size-[15px]">
                      <TypeIcon type={item.type} />
                    </span>
                    <span className="min-w-0">
                      <Marquee>{type}</Marquee>
                    </span>
                    {!hideSource && <SourceMark source={item.source} />}
                  </span>
                )}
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
                  {names.length ? (
                    // One line: when the pills are wider than the column they slide.
                    <Marquee>
                      <span className="inline-flex gap-1">
                        {names.map((name) => (
                          <span
                            key={name}
                            className="inline-flex h-[26px] items-center gap-1.5 rounded-full bg-hover pr-2.5 pl-2 text-[0.78125rem] font-medium text-secondary [&_svg]:size-[13px]"
                          >
                            <FolderIcon />
                            {name}
                          </span>
                        ))}
                      </span>
                    </Marquee>
                  ) : (
                    <span className="text-border">—</span>
                  )}
                </span>
                <span
                  aria-hidden="true"
                  className="justify-self-start max-[900px]:justify-self-end"
                >
                  <ListStatusPill status={status} />
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
