"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Poster } from "@/components/media/Poster";
import {
  ChevronDownIcon,
  CornerArrowIcon,
  LayersIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { withYear, type Relation } from "@/lib/collectionCheck";
import { typeLabel } from "@/lib/mediaTypes";
import type { MediaItem } from "@/types/media";

/** How many included titles a row shows before "+N"; a phone shows one. */
const SHOWN = 3;

const PILL =
  "inline-flex h-[26px] max-w-full min-w-0 items-center gap-1.5 rounded-full px-2.5 text-[12px] text-secondary";
const NEUTRAL = "bg-hover shadow-[inset_0_0_0_1px_var(--border)]";
/** On the tinted row of the next title. */
const ON_TINT = "bg-surface shadow-[inset_0_0_0_1px_var(--bord)]";
const ACCENT =
  "bg-(--soft) font-semibold text-(--accent-strong) shadow-[inset_0_0_0_1px_var(--bord)]";
const ICON = "flex shrink-0 text-accent [&_svg]:size-[13px]";
/** A pill that opens the list: above the row's click layer. */
const TRIGGER = cn(
  PILL,
  ACCENT,
  "relative z-10 shrink-0 cursor-pointer max-[519.98px]:h-7",
  "outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]",
);

const count = (n: number) => `${n} ${n === 1 ? "title" : "titles"}`;

/**
 * The open list: which title it starts from, and how to close it. Esc, a click
 * outside and tabbing away all close it, so only one is ever open.
 */
function usePopover() {
  const [from, setFrom] = useState<number>();
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const open = from !== undefined;

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setFrom(undefined);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setFrom(undefined);
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return {
    from,
    id,
    box: {
      ref: box,
      // The row or card holding it is raised over its neighbours while open.
      "data-relation-open": open || undefined,
      onBlur: (event: React.FocusEvent) => {
        const next = event.relatedTarget;
        if (next && !event.currentTarget.contains(next)) setFrom(undefined);
      },
    },
    toggle: (at: number) => ({
      type: "button" as const,
      "aria-expanded": from === at,
      "aria-controls": from === at ? id : undefined,
      onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
        trigger.current = event.currentTarget;
        setFrom(from === at ? undefined : at);
      },
    }),
  };
}

function TitleList({
  id,
  heading,
  titles,
  className,
}: {
  id: string;
  heading: string;
  titles: MediaItem[];
  className: string;
}) {
  return (
    <div
      id={id}
      role="group"
      aria-label={heading}
      className={cn(
        "absolute z-20 flex cursor-default flex-col gap-2 rounded-[14px] bg-surface p-2.5 text-left shadow-(--shadow-popover) transition-opacity duration-[120ms] motion-reduce:transition-none starting:opacity-0",
        className,
      )}
    >
      <p className="text-[11px] font-bold tracking-[0.07em] text-muted uppercase">
        {heading}
      </p>
      <ul className="flex flex-col gap-2">
        {titles.map((item) => (
          <li key={item.id} className="flex items-center gap-2">
            <Poster
              id={item.id}
              title={item.title}
              src={item.posterUrl}
              className="aspect-auto h-8 w-[22px] rounded-[5px] text-[11px]"
            />
            <span className="min-w-0">
              <span className="line-clamp-2 text-[12.5px] leading-[1.3] font-semibold text-primary">
                {item.title}
              </span>
              <span className="block text-[11.5px] text-muted">
                {typeLabel(item.type)}
                {item.year !== undefined && ` · ${item.year}`}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Under a row's facts: the titles a collection includes, or where a movie also is. */
export function RowRelation({
  relation,
  tinted,
}: {
  relation: Relation;
  /** On the next title's row, which has an accent wash. */
  tinted: boolean;
}) {
  const popover = usePopover();
  const skin = tinted ? ON_TINT : NEUTRAL;

  if (relation.kind === "also") {
    return (
      <p className="mt-1.5 flex min-w-0">
        <span className={cn(PILL, skin)}>
          <span aria-hidden="true" className={ICON}>
            <CornerArrowIcon />
          </span>
          <span className="shrink-0 font-medium text-muted">Also in</span>
          <span className="truncate font-semibold text-primary">
            {relation.names}
          </span>
        </span>
      </p>
    );
  }

  const { titles } = relation;
  const more = (from: number, className: string) =>
    titles.length > from && (
      <button
        {...popover.toggle(from)}
        aria-label={`${titles.length - from} more: ${titles
          .slice(from)
          .map((item) => item.title)
          .join(", ")}`}
        title={titles
          .slice(from)
          .map((item) => item.title)
          .join(", ")}
        className={cn(TRIGGER, className)}
      >
        +{titles.length - from}
      </button>
    );

  return (
    // On a phone the list hangs under the whole row, as wide as it; from 520px,
    // under these pills.
    <div {...popover.box} className="mt-1.5 min-[520px]:relative">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-semibold text-muted">
          <span
            aria-hidden="true"
            className="flex text-accent [&_svg]:size-3.5"
          >
            <LayersIcon />
          </span>
          Includes
        </span>
        {titles.slice(0, SHOWN).map((item, index) => (
          <span
            key={item.id}
            className={cn(PILL, skin, index > 0 && "max-[519.98px]:hidden")}
          >
            <span className="truncate font-semibold text-primary max-[519.98px]:max-w-[104px]">
              {item.title}
            </span>
            {item.year !== undefined && (
              <span className="shrink-0 text-muted tabular-nums max-[519.98px]:hidden">
                {item.year}
              </span>
            )}
          </span>
        ))}
        {more(1, "min-[520px]:hidden")}
        {more(SHOWN, "max-[519.98px]:hidden")}
      </div>
      {popover.from !== undefined && (
        <TitleList
          id={popover.id}
          heading={`${titles.length - popover.from} more ${titles.length - popover.from === 1 ? "title" : "titles"}`}
          titles={titles.slice(popover.from)}
          className="inset-x-0 top-full mt-1.5 min-[520px]:right-auto min-[520px]:w-64 min-[520px]:max-w-full"
        />
      )}
    </div>
  );
}

/** The same on a grid card, where there is only the card's width. */
export function CardRelation({
  relation,
  onOpen,
  quiet = false,
  flat = false,
  className,
  listClassName = "inset-x-0 bottom-[calc(100%+6px)]",
}: {
  relation: Relation;
  /** A click on the "Also in" pill opens the title, as the rest of the card does. */
  onOpen: () => void;
  /**
   * The card says it in its own hint: the "Also in" pill then has none, and sits
   * under the card's click layer, so hovering it is hovering the card.
   */
  quiet?: boolean;
  /** One neutral line for either kind, as a group's grid card draws it. */
  flat?: boolean;
  /** Where the pill sits, and where its list opens. */
  className?: string;
  listClassName?: string;
}) {
  const popover = usePopover();

  if (relation.kind === "also" && flat) {
    return (
      <p
        title={`In ${relation.names}`}
        className={cn("relative z-10 mt-2 flex min-w-0", className)}
      >
        <span
          onClick={onOpen}
          className={cn(PILL, NEUTRAL, "cursor-pointer font-semibold")}
        >
          <span aria-hidden="true" className={ICON}>
            <CornerArrowIcon />
          </span>
          <span className="truncate">In {relation.names}</span>
        </span>
      </p>
    );
  }

  if (relation.kind === "also") {
    return (
      // Above the card's click layer, so the full name shows on hover.
      <p
        title={quiet ? undefined : relation.names}
        onClick={onOpen}
        className={cn(
          !quiet && "relative z-10 cursor-pointer",
          "mt-2 flex items-start gap-1.5 rounded-[10px] px-2.5 py-1.5 text-[12px] leading-[1.3] font-semibold text-primary",
          NEUTRAL,
        )}
      >
        <span aria-hidden="true" className={cn(ICON, "mt-px")}>
          <CornerArrowIcon />
        </span>
        <span className="line-clamp-2 min-w-0 [overflow-wrap:anywhere]">
          <span className="sr-only">Also in </span>
          {relation.names}
        </span>
      </p>
    );
  }

  const label = `Includes ${count(relation.titles.length)}`;
  return (
    <div {...popover.box} className={cn("relative mt-2 flex", className)}>
      <button
        {...popover.toggle(0)}
        className={
          flat
            ? cn(
                PILL,
                NEUTRAL,
                "relative z-10 cursor-pointer font-semibold outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]",
              )
            : TRIGGER
        }
      >
        <span aria-hidden="true" className={ICON}>
          <LayersIcon />
        </span>
        <span className="truncate">{label}</span>
        <span aria-hidden="true" className="flex shrink-0 [&_svg]:size-[13px]">
          <ChevronDownIcon />
        </span>
      </button>
      {popover.from !== undefined && (
        <TitleList
          id={popover.id}
          heading={label}
          titles={relation.titles}
          className={listClassName}
        />
      )}
    </div>
  );
}

/** What a title's hint says about its tie to another. */
export const relationHint = (relation?: Relation) =>
  relation &&
  (relation.kind === "also"
    ? `This title already exists in ${relation.names}`
    : `This collection already has ${relation.titles.map(withYear).join(", ")}`);

/**
 * The same pill inside a picker's choice, which is one button itself: nothing
 * of its own to press, and only spans.
 */
export function PickRelation({
  relation,
  grid,
}: {
  relation: Relation;
  grid: boolean;
}) {
  const also = relation.kind === "also";
  return (
    <span
      className={cn(
        "mt-1 flex min-w-0 gap-1.5 self-start text-[12px] text-secondary",
        grid
          ? "items-start rounded-[10px] px-2.5 py-1.5 leading-[1.3]"
          : "h-[22px] w-fit max-w-full items-center rounded-full px-2.5",
        NEUTRAL,
      )}
    >
      <span aria-hidden="true" className={cn(ICON, grid && "mt-px")}>
        {also ? <CornerArrowIcon /> : <LayersIcon />}
      </span>
      <span
        className={cn(
          "min-w-0 [overflow-wrap:anywhere]",
          grid ? "line-clamp-2" : "truncate",
        )}
      >
        <span className="font-medium text-muted">
          {also ? "Also in" : "Includes"}{" "}
        </span>
        <span className="font-semibold text-primary">
          {also ? relation.names : relation.titles.map(withYear).join(", ")}
        </span>
      </span>
    </span>
  );
}
