"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { CoverStack } from "@/components/library/cover-stack";
import { Poster } from "@/components/media/Poster";
import { CheckIcon, FilterIcon, SearchIcon } from "@/components/ui/icons";
import { Select } from "@/components/ui/Select";
import { Tip } from "@/components/ui/tip";
import { PickRelation, relationHint } from "@/components/group/Relations";
import type { Relation } from "@/lib/collectionCheck";
import { ViewToggle } from "@/components/ui/view-toggle";
import { cn } from "@/lib/cn";
import { typeLabel } from "@/lib/mediaTypes";
import type { MediaItem, MediaType } from "@/types/media";
import { Marquee } from "@/components/ui/Marquee";

/** One choice in the picker: a title, or a group. */
export interface PickerRow {
  id: string;
  title: string;
  /** The small line under the name. */
  meta: string;
  posterUrl?: string;
  /** A group's titles, shown as a stack of covers instead of one poster. */
  covers?: MediaItem[];
  /** Already in the group: shown, but not to be picked. */
  inGroup: boolean;
  /** The kind of title; given, the picker can filter by it. */
  type?: MediaType;
  /** A film it shares with another title, to know before picking it. */
  relation?: Relation;
}

/** The small line under a title's name: its type, year or count. */
export const titleMeta = (item: MediaItem) =>
  item.type === "collection"
    ? `${typeLabel(item.type)} · ${item.entries.length} ${item.entries.length === 1 ? "title" : "titles"}`
    : [typeLabel(item.type), item.year].filter(Boolean).join(" · ");

/**
 * Titles and groups with their covers, as a list or small boxes (the same
 * switch as elsewhere), to pick one, or several with `multiple`. A search field is shown only when
 * `onQuery` is given. Those already in the group are dimmed and tagged. Arrow
 * keys move the choice, as in any radio group.
 */
export function GroupPicker({
  rows: allRows,
  query,
  onQuery,
  chosen,
  onChoose,
  multiple = false,
  empty,
  layout,
  onLayout,
  listClassName,
  heightClassName,
  steady = false,
  toggle = true,
  focusSearch = true,
  hints = false,
}: {
  rows: PickerRow[];
  query?: string;
  /** Given, a search field is shown above the titles. */
  onQuery?: (query: string) => void;
  /** The chosen id, or with `multiple` the chosen ids. */
  chosen: string | string[];
  /** Chooses the id; with `multiple`, switches it on or off. */
  onChoose: (id: string) => void;
  /** Lets several be chosen: checkboxes instead of a radio group. */
  multiple?: boolean;
  /** What to show when nothing matches. */
  empty: React.ReactNode;
  layout: "list" | "grid";
  onLayout: (layout: "list" | "grid") => void;
  /** Overrides the list's height, so a taller dialog can show more before it scrolls. */
  listClassName?: string;
  /** The list's fixed height, so the dialog never grows or shrinks with the results. */
  heightClassName?: string;
  /** Keeps that height however few results there are (the default height if none is given). */
  steady?: boolean;
  /** Left out where the page around it already has the list / grid switch. */
  toggle?: boolean;
  /** Puts the cursor in the search field; off where another field comes first. */
  focusSearch?: boolean;
  /** Hovering a choice says its full name, and what it shares. */
  hints?: boolean;
}) {
  const list = useRef<HTMLDivElement>(null);
  // Filter by kind (movie, anime…) when the rows are of more than one.
  const [kind, setKind] = useState("all");
  const kinds = useMemo(() => {
    const counts = new Map<MediaType, number>();
    for (const row of allRows) {
      if (row.type) counts.set(row.type, (counts.get(row.type) ?? 0) + 1);
    }
    return counts;
  }, [allRows]);
  const filterable = kinds.size > 1;
  // A kind that has gone (its titles were all picked off the list) is "all".
  const activeKind = kinds.has(kind as MediaType) ? kind : "all";
  const rows =
    filterable && activeKind !== "all"
      ? allRows.filter((row) => row.type === activeKind)
      : allRows;
  const pickable = rows.filter((row) => !row.inGroup);
  const grid = layout === "grid";
  // One height whatever is shown: many results scroll, few leave room, none say so.
  const height =
    heightClassName ??
    (steady
      ? grid
        ? "h-[320px]"
        : "h-[276px]"
      : grid
        ? "max-h-[320px]"
        : "max-h-[276px]");
  const isChosen = (id: string) =>
    Array.isArray(chosen) ? chosen.includes(id) : id === chosen;
  const anyChosen = Array.isArray(chosen) ? chosen.length > 0 : !!chosen;

  const move = (event: KeyboardEvent, id: string) => {
    const at = pickable.findIndex((row) => row.id === id);
    const step =
      event.key === "ArrowDown" || event.key === "ArrowRight"
        ? 1
        : event.key === "ArrowUp" || event.key === "ArrowLeft"
          ? -1
          : 0;
    if (!step || !pickable.length) return;
    event.preventDefault();
    const next = pickable[(at + step + pickable.length) % pickable.length];
    // One choice follows the arrows; several only move the focus.
    if (!multiple) onChoose(next.id);
    list.current
      ?.querySelector<HTMLElement>(`[data-id="${CSS.escape(next.id)}"]`)
      ?.focus();
  };

  return (
    // Nothing in the picker may widen the dialog's body, so no bar can show
    // under the list.
    // The 3px of padding, taken back by the margin, leaves room inside the
    // clip for the search box's focus ring.
    <div className="-m-[3px] flex min-w-0 flex-col gap-3 overflow-hidden p-[3px]">
      {(onQuery || toggle || filterable) && (
        <div className="flex items-center justify-end gap-2.5">
          {onQuery && (
            <label className="flex h-8 min-w-0 flex-1 items-center gap-2.5 rounded-md bg-hover px-3 text-muted focus-within:shadow-[0_0_0_3px_var(--ring),inset_0_0_0_1px_var(--accent)] [&_svg]:size-4">
              <SearchIcon />
              <input
                type="search"
                autoFocus={focusSearch}
                value={query ?? ""}
                onChange={(event) => onQuery(event.target.value)}
                placeholder="Search your library"
                aria-label="Search your library"
                maxLength={100}
                className="min-w-0 flex-1 bg-transparent text-[13.5px] text-primary outline-none placeholder:text-muted max-[561px]:placeholder:text-[13px] max-lg:text-base"
              />
            </label>
          )}
          {filterable && (
            <div className="w-52 shrink-0 max-sm:w-auto [&_[role=combobox]]:!h-8 [&_[role=combobox]]:rounded-md [&_[role=combobox]]:px-2.5 [&_[role=combobox]]:text-[13px] max-[561px]:[&_[role=combobox]>span:first-child>span:last-child]:sr-only">
              <Select
                size="lg"
                prefix="Type"
                leadingIcon={<FilterIcon />}
                aria-label="Filter by type"
                value={activeKind}
                onValueChange={setKind}
                active={activeKind !== "all"}
                options={[
                  { value: "all", label: "All", count: allRows.length },
                  ...[...kinds].map(([type, count]) => ({
                    value: type,
                    label: typeLabel(type),
                    count,
                  })),
                ]}
              />
            </div>
          )}
          {/* No L / G keys here: they would change the layout as you type. */}
          {toggle && (
            <ViewToggle
              value={layout}
              onValueChange={onLayout}
              size="sm"
              shortcuts={false}
            />
          )}
        </div>
      )}
      {rows.length ? (
        <div
          ref={list}
          role={multiple ? "group" : "radiogroup"}
          aria-label="Titles and groups"
          className={cn(
            // Only the list scrolls, and only up and down.
            "[scrollbar-width:thin] overflow-x-hidden overflow-y-auto overscroll-contain rounded-[16px] border border-border bg-raised",
            grid
              ? "grid grid-cols-[repeat(auto-fill,minmax(112px,1fr))] content-start gap-2 p-2.5 max-[640px]:grid-cols-3"
              : "",
            height,
            listClassName,
          )}
        >
          {rows.map((row) => {
            const { id, title, meta, posterUrl, covers, inGroup, relation } =
              row;
            const selected = isChosen(id);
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
            // A group: up to three covers, stacked as on the group's card.
            const cover = covers ? (
              <CoverStack
                items={covers}
                className={
                  grid
                    ? "aspect-2/3 w-[50%] rounded-[10px] max-[640px]:w-[40%] [&:not(:first-child)]:-ml-[37.5%] max-[640px]:[&:not(:first-child)]:-ml-[30%]"
                    : "h-[52px] w-9 rounded-[8px] [&:not(:first-child)]:-ml-[25px]"
                }
              />
            ) : (
              <Poster
                id={id}
                title={title}
                src={posterUrl}
                className={
                  grid
                    ? cn(
                        "aspect-2/3 w-full rounded-[10px] border-2",
                        selected ? "border-accent" : "border-transparent",
                      )
                    : "h-[52px] w-9 rounded-[8px]"
                }
              />
            );
            const choice = (
              <button
                key={id}
                type="button"
                role={multiple ? "checkbox" : "radio"}
                data-id={id}
                aria-checked={selected}
                aria-disabled={inGroup || undefined}
                tabIndex={
                  inGroup
                    ? -1
                    : selected || (!anyChosen && id === pickable[0]?.id)
                      ? 0
                      : -1
                }
                onClick={() => !inGroup && onChoose(id)}
                onKeyDown={(event) => !inGroup && move(event, id)}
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
                {/* In a list every row's cover sits in the same width, so the
                    titles line up; one or two covers are centred in it. */}
                {grid ? (
                  cover
                ) : (
                  <span className="flex w-[88px] shrink-0 justify-center">
                    {cover}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span
                    title={hints ? undefined : title}
                    className={cn(
                      "block font-semibold text-primary",
                      grid
                        ? "line-clamp-2 text-[13px] leading-tight"
                        : "text-[14.5px] leading-snug",
                    )}
                  >
                    {grid ? title : <Marquee>{title}</Marquee>}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 block min-w-0 text-secondary",
                      grid ? "text-xs" : "text-[12.5px]",
                    )}
                  >
                    <Marquee>{meta}</Marquee>
                  </span>
                  {relation && <PickRelation relation={relation} grid={grid} />}
                </span>
                {inGroup ? tag : mark}
              </button>
            );
            return hints ? (
              <Tip key={id} label={title} detail={relationHint(relation)}>
                {choice}
              </Tip>
            ) : (
              choice
            );
          })}
        </div>
      ) : (
        <div
          className={cn(
            "flex flex-col items-center gap-2 py-6 text-center text-sm text-secondary",
            // Held to the list's height, so the dialog doesn't shrink.
            (steady || heightClassName) &&
              cn(
                "justify-center rounded-[16px] border border-border bg-raised",
                height,
              ),
          )}
        >
          {empty}
        </div>
      )}
    </div>
  );
}
