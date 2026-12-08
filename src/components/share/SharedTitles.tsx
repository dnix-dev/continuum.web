"use client";

import { useState } from "react";
import { Choice } from "@/components/search/TypeFilter";
import { Button } from "@/components/ui/Button";
import { CheckIcon, ClapperIcon } from "@/components/ui/icons";
import { ViewToggle } from "@/components/ui/view-toggle";
import { useLayoutChoice } from "@/components/views/useLibraryLayout";
import { cn } from "@/lib/cn";
import { BUILT_IN, typeLabel } from "@/lib/mediaTypes";
import type { SharedTitle } from "@/server/sharing/shared";
import type { MediaType } from "@/types/media";

const card =
  "rounded-lg border border-border bg-surface shadow-(--shadow-entry)";

function Row({ title, pill }: { title: SharedTitle; pill: boolean }) {
  return (
    <li className="flex h-[76px] items-center gap-3.5 rounded-[14px] pr-3 pl-2.5 hover:bg-bg min-[720px]:h-[84px]">
      <span className="flex h-[63px] w-[42px] shrink-0 items-center justify-center overflow-hidden rounded-[9px] bg-hover text-muted shadow-(--shadow-poster-row) min-[720px]:h-[69px] min-[720px]:w-[46px]">
        {title.posterUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={title.posterUrl}
            alt=""
            loading="lazy"
            className="size-full object-cover"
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
function Tile({ title, pill }: { title: SharedTitle; pill: boolean }) {
  return (
    <li className={cn(card, "min-w-0 rounded-[16px] p-2")}>
      <span className="relative flex aspect-2/3 items-center justify-center overflow-hidden rounded-[10px] bg-hover text-muted">
        {title.posterUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={title.posterUrl}
            alt=""
            loading="lazy"
            className="size-full object-cover"
          />
        ) : (
          <ClapperIcon />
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
    </li>
  );
}

/** The group's titles, narrowed by the kinds ticked; none ticked means all. */
export function SharedTitles({
  titles,
  mine,
}: {
  titles: SharedTitle[];
  /** The viewer's own group: every title is theirs, so none is marked. */
  mine: boolean;
}) {
  const [picked, setPicked] = useState<MediaType[]>([]);
  const [layout, setLayout] = useLayoutChoice("shared");
  const found = (Object.keys(BUILT_IN) as MediaType[]).filter((type) =>
    titles.some((title) => title.type === type),
  );
  const shown = picked.length
    ? titles.filter((title) => picked.includes(title.type))
    : titles;
  const total = `${titles.length} ${titles.length === 1 ? "title" : "titles"}`;
  const toggle = (type: MediaType) =>
    setPicked((now) =>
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
                checked={!picked.length}
                onChange={() => setPicked([])}
              />
              {found.map((type) => (
                <Choice
                  key={type}
                  label={typeLabel(type)}
                  count={titles.filter((t) => t.type === type).length}
                  noun="title"
                  compact
                  checked={picked.includes(type)}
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
        <p
          aria-live="polite"
          className="shrink-0 text-[13px] text-muted max-[720px]:sr-only"
        >
          {picked.length ? `${shown.length} of ${total}` : total}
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
              <Row key={title.id} title={title} pill={!mine && title.owned} />
            ))}
          </ul>
        ) : (
          <ul className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-3 min-[720px]:grid-cols-[repeat(auto-fill,minmax(170px,1fr))]">
            {shown.map((title) => (
              <Tile key={title.id} title={title} pill={!mine && title.owned} />
            ))}
          </ul>
        )
      ) : (
        <div className="mt-6 flex flex-col items-center gap-3">
          <p className="text-[14px] text-muted">No titles of this type</p>
          <Button variant="soft" onClick={() => setPicked([])}>
            Show all
          </Button>
        </div>
      )}
    </>
  );
}
