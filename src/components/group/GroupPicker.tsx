"use client";

import { useRef, type KeyboardEvent } from "react";
import { Poster } from "@/components/media/Poster";
import { CheckIcon, SearchIcon } from "@/components/ui/icons";
import { ViewToggle } from "@/components/ui/view-toggle";
import { cn } from "@/lib/cn";
import { typeLabel } from "@/lib/mediaTypes";
import type { MediaItem } from "@/types/media";

export interface PickerRow {
  item: MediaItem;
  /** Already in the group: shown, but not to be picked. */
  inGroup: boolean;
}

const meta = (item: MediaItem) =>
  item.type === "collection"
    ? `${typeLabel(item.type)} · ${item.entries.length} ${item.entries.length === 1 ? "title" : "titles"}`
    : [typeLabel(item.type), item.year].filter(Boolean).join(" · ");

/**
 * A search field over your titles with their covers, as a list or small boxes
 * (the same switch as elsewhere), to pick one. Those already in the group are
 * dimmed and tagged. Arrow keys move the choice, as in any radio group.
 */
export function GroupPicker({
  rows,
  query,
  onQuery,
  chosen,
  onChoose,
  empty,
  layout,
  onLayout,
}: {
  rows: PickerRow[];
  query: string;
  onQuery: (query: string) => void;
  chosen: string;
  onChoose: (id: string) => void;
  /** What to show when nothing matches. */
  empty: React.ReactNode;
  layout: "list" | "grid";
  onLayout: (layout: "list" | "grid") => void;
}) {
  const list = useRef<HTMLDivElement>(null);
  const pickable = rows.filter((row) => !row.inGroup);
  const grid = layout === "grid";

  const move = (event: KeyboardEvent, id: string) => {
    const at = pickable.findIndex((row) => row.item.id === id);
    const step =
      event.key === "ArrowDown" || event.key === "ArrowRight"
        ? 1
        : event.key === "ArrowUp" || event.key === "ArrowLeft"
          ? -1
          : 0;
    if (!step || !pickable.length) return;
    event.preventDefault();
    const next = pickable[(at + step + pickable.length) % pickable.length];
    onChoose(next.item.id);
    list.current
      ?.querySelector<HTMLElement>(`[data-id="${CSS.escape(next.item.id)}"]`)
      ?.focus();
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2.5">
        <label className="flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-[12px] bg-hover px-3.5 text-muted focus-within:shadow-[0_0_0_3px_var(--ring),inset_0_0_0_1px_var(--accent)] [&_svg]:size-[17px]">
          <SearchIcon />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Search your library"
            aria-label="Search your library"
            maxLength={100}
            className="min-w-0 flex-1 bg-transparent text-[14.5px] text-primary outline-none placeholder:text-muted"
          />
        </label>
        {/* No L / G keys here: they would change the layout as you type. */}
        <ViewToggle
          value={layout}
          onValueChange={onLayout}
          size="sm"
          shortcuts={false}
        />
      </div>
      {rows.length ? (
        <div
          ref={list}
          role="radiogroup"
          aria-label="Titles in your library"
          className={cn(
            "[scrollbar-width:thin] overflow-y-auto overscroll-contain rounded-[16px] border border-border bg-raised",
            grid
              ? "grid max-h-[320px] grid-cols-[repeat(auto-fill,minmax(112px,1fr))] content-start gap-2 p-2.5"
              : "max-h-[276px]",
          )}
        >
          {rows.map(({ item, inGroup }) => {
            const selected = item.id === chosen;
            const mark = (
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-[22px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-field/60 [&_svg]:size-3",
                  selected && "border-accent bg-accent text-on-accent",
                  grid && "absolute top-3 right-3 bg-surface",
                  grid && selected && "bg-accent",
                )}
              >
                {selected && <CheckIcon />}
              </span>
            );
            const tag = (
              <span
                className={cn(
                  "inline-flex h-6 shrink-0 items-center rounded-full bg-hover px-[9px] text-xs font-semibold text-secondary",
                  grid && "absolute top-3 right-3 bg-surface shadow-sm",
                )}
              >
                {grid ? "In group" : "In this group"}
              </span>
            );
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                data-id={item.id}
                aria-checked={selected}
                aria-disabled={inGroup || undefined}
                tabIndex={
                  inGroup
                    ? -1
                    : selected || (!chosen && item === pickable[0]?.item)
                      ? 0
                      : -1
                }
                onClick={() => !inGroup && onChoose(item.id)}
                onKeyDown={(event) => !inGroup && move(event, item.id)}
                className={cn(
                  "text-left outline-none",
                  grid
                    ? "relative flex min-w-0 flex-col gap-1.5 rounded-[14px] p-2 focus-visible:shadow-[0_0_0_2px_var(--ring)]"
                    : "flex h-[68px] w-full items-center gap-3 border-b border-border px-3 last:border-b-0 focus-visible:shadow-[inset_0_0_0_2px_var(--ring)]",
                  inGroup
                    ? "cursor-not-allowed opacity-55"
                    : "cursor-pointer transition-colors duration-(--dur-fast) hover:bg-hover motion-reduce:transition-none",
                  selected &&
                    "rounded-[14px] border-transparent bg-accent-soft shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--accent)_26%,transparent)] hover:bg-accent-soft",
                )}
              >
                <Poster
                  id={item.id}
                  title={item.title}
                  src={item.posterUrl}
                  className={
                    grid
                      ? "aspect-2/3 w-full rounded-[10px]"
                      : "h-[52px] w-9 rounded-[8px]"
                  }
                />
                <span className="min-w-0 flex-1">
                  <span
                    title={item.title}
                    className={cn(
                      "block font-semibold text-primary",
                      grid
                        ? "line-clamp-2 text-[13px] leading-tight"
                        : "truncate text-[14.5px] leading-snug",
                    )}
                  >
                    {item.title}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 block truncate text-secondary",
                      grid ? "text-xs" : "text-[12.5px]",
                    )}
                  >
                    {meta(item)}
                  </span>
                </span>
                {inGroup ? tag : mark}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 py-6 text-center text-sm text-secondary">
          {empty}
        </div>
      )}
    </div>
  );
}
