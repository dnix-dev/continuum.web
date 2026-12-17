"use client";

import { Poster } from "@/components/media/Poster";
import { useEffect, useState } from "react";
import { Choice } from "@/components/search/TypeFilter";
import { Button } from "@/components/ui/Button";
import { CheckIcon, ClapperIcon, ExternalIcon } from "@/components/ui/icons";
import { ViewToggle } from "@/components/ui/view-toggle";
import {
  useLayoutChoice,
  type LibraryLayout,
} from "@/components/views/useLibraryLayout";
import { cn } from "@/lib/cn";
import { rememberLayout } from "@/lib/layoutCookie";
import { BUILT_IN, typeLabel } from "@/lib/mediaTypes";
import { linkVerb } from "@/lib/sharedSource";
import type { SharedTitle } from "@/server/sharing/shared";
import type { MediaType } from "@/types/media";

// Below 1024px the filter is drawn smaller.
const smallChip =
  "max-[1024px]:!h-8 max-[1024px]:gap-1.5 max-[1024px]:rounded-[10px] max-[1024px]:pr-1.5 max-[1024px]:pl-2 max-[1024px]:text-[12.5px] max-[1024px]:[&>span:last-child]:h-[18px] max-[1024px]:[&>span:last-child]:min-w-[18px] max-[1024px]:[&>span:last-child]:px-[5px] max-[1024px]:[&>span:last-child]:text-[11px]";
const smallBox =
  "max-[1024px]:size-3.5 max-[1024px]:rounded-[5px] max-[1024px]:[&>svg]:size-2.5";

const card =
  "rounded-lg border border-border bg-surface shadow-(--shadow-entry)";

/**
 * Where the sharer watches or reads a title. Opens in a new tab, without
 * telling that site where you came from; a link from a stranger, so it says
 * which site it goes to.
 */
function SourceLink({
  title,
  row = false,
}: {
  title: SharedTitle;
  /** On a list row: only the icon on a phone. */
  row?: boolean;
}) {
  if (!title.source) return null;
  const words = `${linkVerb(title.type)} ${title.source.label}`;
  return (
    <a
      href={title.source.url}
      target="_blank"
      rel="noopener noreferrer nofollow"
      referrerPolicy="no-referrer"
      title={words}
      className={cn(
        "inline-flex min-w-0 items-center gap-1.5 rounded-[8px] font-semibold text-accent-hover outline-none hover:underline focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-3.5 [&_svg]:shrink-0",
        row
          ? "h-8 max-w-[190px] shrink-0 px-2 text-[12.5px] max-[720px]:size-8 max-[720px]:justify-center max-[720px]:px-0"
          : "mt-1 h-6 max-w-full px-0.5 text-[12px]",
      )}
    >
      <ExternalIcon />
      <span className={cn("truncate", row && "max-[720px]:sr-only")}>
        {words}
      </span>
    </a>
  );
}

function Row({
  title,
  pill,
  rank,
}: {
  title: SharedTitle;
  pill: boolean;
  rank?: number;
}) {
  return (
    <li className="flex h-[76px] items-center gap-3.5 rounded-[14px] pr-3 pl-2.5 hover:bg-bg min-[720px]:h-[84px]">
      {rank !== undefined && (
        <span className="w-5 shrink-0 text-center text-[15px] font-bold text-accent tabular-nums">
          <span className="sr-only">Number </span>
          {rank}
        </span>
      )}
      <span className="flex h-[63px] w-[42px] shrink-0 items-center justify-center overflow-hidden rounded-[9px] bg-hover text-muted shadow-(--shadow-poster-row) min-[720px]:h-[69px] min-[720px]:w-[46px]">
        {title.posterUrl ? (
          <Poster
            id={title.title}
            title={title.title}
            src={title.posterUrl}
            className="aspect-auto size-full rounded-none"
          />
        ) : (
          <ClapperIcon />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p
          title={title.title}
          className="truncate text-[15.5px] font-semibold text-primary"
        >
          {title.title}
        </p>
        <p className="mt-[5px] flex items-center gap-2 text-[12.5px] text-muted">
          <span className="inline-flex h-5 items-center rounded-[7px] bg-hover px-2 text-[11.5px] font-semibold text-secondary">
            {typeLabel(title.type)}
          </span>
          {title.year}
        </p>
      </div>
      <SourceLink title={title} row />
      {pill && (
        <span className="inline-flex h-[26px] shrink-0 items-center gap-1 rounded-full bg-surface px-2.5 text-[12px] font-bold text-accent-hover shadow-[inset_0_0_0_1px_var(--accent-line)] max-[720px]:w-[26px] max-[720px]:justify-center max-[720px]:px-0 [&_svg]:size-3">
          <CheckIcon />
          <span className="max-[720px]:sr-only">In your library</span>
        </span>
      )}
    </li>
  );
}

/** One title as a poster card, for the grid. */
function Tile({
  title,
  pill,
  rank,
}: {
  title: SharedTitle;
  pill: boolean;
  rank?: number;
}) {
  return (
    <li className={cn(card, "min-w-0 rounded-[16px] p-2")}>
      <span className="relative flex aspect-2/3 items-center justify-center overflow-hidden rounded-[10px] bg-hover text-muted">
        {title.posterUrl ? (
          <Poster
            id={title.title}
            title={title.title}
            src={title.posterUrl}
            className="aspect-auto size-full rounded-none text-3xl"
          />
        ) : (
          <ClapperIcon />
        )}
        {rank !== undefined && (
          <span className="absolute top-1.5 left-1.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-accent px-1.5 text-[12px] font-bold text-on-accent tabular-nums shadow-(--shadow-media)">
            <span className="sr-only">Number </span>
            {rank}
          </span>
        )}
        {pill && (
          <span className="absolute top-1.5 right-1.5 flex size-[26px] items-center justify-center rounded-full bg-surface text-accent-hover shadow-[inset_0_0_0_1px_var(--accent-line)] [&_svg]:size-3.5">
            <CheckIcon />
            <span className="sr-only">In your library</span>
          </span>
        )}
      </span>
      <p
        title={title.title}
        className="mt-2 truncate px-0.5 text-[14px] font-semibold text-primary"
      >
        {title.title}
      </p>
      <p className="mt-1 flex items-center gap-2 px-0.5 pb-0.5 text-[12px] text-muted">
        <span className="inline-flex h-5 items-center rounded-[7px] bg-hover px-2 text-[11.5px] font-semibold text-secondary">
          {typeLabel(title.type)}
        </span>
        {title.year}
      </p>
      <SourceLink title={title} />
    </li>
  );
}

/** The group's titles, of the kinds ticked. All ticks or unticks every kind. */
export function SharedTitles({
  titles,
  mine,
  drawn,
  numbered = false,
}: {
  titles: SharedTitle[];
  /** A ranked list: each title shows its place in the whole list. */
  numbered?: boolean;
  /** List or grid, as the server knows it from the cookie. */
  drawn?: LibraryLayout;
  /** The viewer's own group: every title is theirs, so none is marked. */
  mine: boolean;
}) {
  // The kinds unticked, so everything starts ticked.
  const [off, setOff] = useState<MediaType[]>([]);
  const [layout, setLayout] = useLayoutChoice("shared", drawn);
  // For the next visit's first paint.
  useEffect(() => rememberLayout(layout), [layout]);
  const found = (Object.keys(BUILT_IN) as MediaType[]).filter((type) =>
    titles.some((title) => title.type === type),
  );
  const shown = titles.filter((title) => !off.includes(title.type));
  const total = `${titles.length} ${titles.length === 1 ? "title" : "titles"}`;
  const toggle = (type: MediaType) =>
    setOff((now) =>
      now.includes(type) ? now.filter((t) => t !== type) : [...now, type],
    );

  return (
    <>
      <div className="relative mt-[18px] flex items-center gap-2">
        {/* One kind leaves nothing to choose between. */}
        {found.length > 1 ? (
          <div className="relative min-w-0 flex-1 max-[720px]:-ml-3.5">
            <fieldset className="relative flex min-w-0 [scrollbar-width:none] items-center gap-2 overflow-x-auto py-0.5 max-[720px]:px-3.5 min-[720px]:flex-wrap [&::-webkit-scrollbar]:hidden">
              <legend className="sr-only">Filter by type</legend>
              <Choice
                label="All"
                count={titles.length}
                noun="title"
                round
                compact
                chipClassName={smallChip}
                boxClassName={cn(smallBox, "max-[1024px]:rounded-full")}
                checked={!off.length}
                onChange={() => setOff(off.length ? [] : found)}
              />
              {found.map((type) => (
                <Choice
                  key={type}
                  label={typeLabel(type)}
                  count={titles.filter((t) => t.type === type).length}
                  noun="title"
                  compact
                  chipClassName={smallChip}
                  boxClassName={smallBox}
                  checked={!off.includes(type)}
                  onChange={() => toggle(type)}
                />
              ))}
            </fieldset>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-9 bg-linear-to-l from-bg to-transparent min-[720px]:hidden"
            />
          </div>
        ) : (
          <div className="flex-1" />
        )}
        {/* Spoken only: the count shows above, and on each type. */}
        <p aria-live="polite" className="sr-only">
          {off.length ? `${shown.length} of ${total}` : total}
        </p>
        <ViewToggle
          value={layout}
          onValueChange={setLayout}
          className="shrink-0"
        />
      </div>
      {shown.length ? (
        layout === "list" ? (
          <ul className={`${card} mt-3 flex flex-col gap-0.5 p-2`}>
            {shown.map((title) => (
              <Row
                key={title.id}
                title={title}
                pill={!mine && title.owned}
                rank={numbered ? titles.indexOf(title) + 1 : undefined}
              />
            ))}
          </ul>
        ) : (
          <ul className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-3 max-[796.98px]:grid-cols-[repeat(auto-fill,minmax(130px,1fr))] min-[720px]:grid-cols-[repeat(auto-fill,minmax(170px,1fr))]">
            {shown.map((title) => (
              <Tile
                key={title.id}
                title={title}
                pill={!mine && title.owned}
                rank={numbered ? titles.indexOf(title) + 1 : undefined}
              />
            ))}
          </ul>
        )
      ) : (
        <div className="mt-6 flex flex-col items-center gap-3">
          <p className="text-[14px] text-muted">No type is ticked</p>
          <Button variant="soft" onClick={() => setOff([])}>
            Show all
          </Button>
        </div>
      )}
    </>
  );
}
