"use client";

import { Poster } from "@/components/media/Poster";
import { useLayoutEffect, useRef, useState } from "react";
import { CheckIcon } from "@/components/ui/icons";
import { Marquee } from "@/components/ui/Marquee";
import { StatusPill } from "@/components/ui/StatusPill";
import { STATUS_LABEL } from "@/lib/status";
import { cn } from "@/lib/cn";
import type { PreviewTitle } from "@/server/sharing/importGroup";

const pill = "shrink-0";

function Row({ title }: { title: PreviewTitle }) {
  const { owned, watched, total, status } = title;
  const image = cn(
    "h-[58px] w-10 rounded-[10px] bg-hover object-cover shadow-(--shadow-poster-row) sm:h-16 sm:w-11",
    !owned &&
      "outline-[1.5px] outline-offset-2 outline-(--accent-line) outline-dashed",
  );
  return (
    <li className="flex h-[92px] items-center gap-4 border-t border-border first:border-t-0 sm:h-[100px]">
      <span className="relative shrink-0">
        {title.posterUrl ? (
          <Poster
            id={title.name}
            title={title.name}
            src={title.posterUrl}
            className={cn("aspect-auto", image)}
          />
        ) : (
          <span aria-hidden="true" className={cn("block", image)} />
        )}
        {owned && (
          <span
            role="img"
            aria-label="In your library"
            className="absolute -right-[5px] -bottom-[5px] flex size-[18px] items-center justify-center rounded-full bg-accent text-on-accent ring-2 ring-raised [&_svg]:size-[11px]"
          >
            <CheckIcon />
          </span>
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14.5px] leading-[18px] font-semibold text-primary">
          {title.name}
        </p>
        <p className="truncate text-[12.5px] leading-4 text-muted">
          {[title.type, title.year].filter(Boolean).join(" · ")}
          {/* Merging into a group of theirs: what it brings, and what it has. */}
          {title.joins !== undefined && (
            <>
              {" · "}
              <span
                className={
                  title.joins ? "font-semibold text-accent-hover" : undefined
                }
              >
                {title.joins ? "Joins your group" : "Already in your group"}
              </span>
            </>
          )}
        </p>
        {!owned ? (
          <p className="mt-[3px] text-[12.5px] leading-4 text-secondary">
            <Marquee>Added as Not started</Marquee>
          </p>
        ) : (
          total > 0 && (
            <div className="mt-[5px] flex items-center gap-2">
              {/* The words beside it say the same, so it is for the eyes. */}
              <span
                aria-hidden="true"
                className="block h-1.5 max-w-[84px] min-w-0 flex-1 overflow-hidden rounded-full bg-selected sm:w-24 sm:max-w-24 sm:flex-none"
              >
                <span
                  className={cn(
                    "block h-full rounded-full",
                    watched >= total ? "bg-(--success)" : "bg-accent",
                  )}
                  style={{ width: `${(watched / total) * 100}%` }}
                />
              </span>
              <span className="text-[12.5px] leading-4 font-semibold whitespace-nowrap text-secondary tabular-nums">
                {watched} of {total}
              </span>
            </div>
          )
        )}
      </div>
      {owned ? (
        <StatusPill status={status} className={pill} />
      ) : (
        <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-(--cover-wash) px-[9px] text-xs font-semibold text-accent-hover shadow-[inset_0_0_0_1px_var(--accent-line)]">
          New
        </span>
      )}
    </li>
  );
}

/** One title as a poster tile: the cover with its mark, the name, what happens. */
function Tile({ title }: { title: PreviewTitle }) {
  const { owned, watched, total, status } = title;
  const note =
    title.joins !== undefined
      ? title.joins
        ? "Joins your group"
        : "Already in your group"
      : owned
        ? total > 0
          ? `${watched} of ${total}`
          : STATUS_LABEL[status]
        : "Added as Not started";
  return (
    <li className="min-w-0">
      <span
        className={cn(
          "relative block aspect-2/3 w-full overflow-hidden rounded-[12px] bg-hover shadow-(--shadow-poster-row)",
          !owned &&
            "outline-[1.5px] outline-offset-2 outline-(--accent-line) outline-dashed",
        )}
      >
        {title.posterUrl && (
          <Poster
            id={title.name}
            title={title.name}
            src={title.posterUrl}
            className="absolute inset-0 aspect-auto size-full rounded-none text-2xl"
          />
        )}
        {owned ? (
          <span
            role="img"
            aria-label="In your library"
            className="absolute top-1.5 right-1.5 flex size-[20px] items-center justify-center rounded-full bg-accent text-on-accent ring-2 ring-raised [&_svg]:size-3"
          >
            <CheckIcon />
          </span>
        ) : (
          <span className="absolute top-1.5 left-1.5 inline-flex h-5 items-center rounded-full bg-(--pill-bg-solid) px-2 text-[11px] font-bold text-(--pill-ink) shadow-(--shadow-deck-pill)">
            New
          </span>
        )}
      </span>
      <p
        title={title.name}
        className="mt-2 truncate text-[13px] leading-4 font-semibold text-primary"
      >
        {title.name}
      </p>
      <p
        className={cn(
          "text-[12px] leading-4",
          title.joins ? "font-semibold text-accent-hover" : "text-muted",
        )}
      >
        <Marquee>{note}</Marquee>
      </p>
    </li>
  );
}

/**
 * The titles a shared group would bring: six rows or so, then it scrolls; or as a
 * grid of posters.
 */
export function ImportList({
  titles,
  view = "list",
}: {
  titles: PreviewTitle[];
  view?: "list" | "grid";
}) {
  const list = useRef<HTMLUListElement>(null);
  const [scrolls, setScrolls] = useState(false);
  const [more, setMore] = useState(false);

  const measure = () => {
    const element = list.current;
    if (!element) return;
    const hidden = element.scrollHeight - element.clientHeight;
    setScrolls(hidden > 1);
    setMore(hidden - element.scrollTop > 1);
  };
  useLayoutEffect(measure, [titles, view]);

  return (
    <div className="relative">
      <ul
        ref={list}
        onScroll={measure}
        tabIndex={scrolls ? 0 : undefined}
        aria-label="Titles in this group"
        className={cn(
          "-mx-1.5 [scrollbar-width:thin] overflow-x-hidden overflow-y-auto rounded-[10px] px-1.5 pb-1.5 outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]",
          view === "grid"
            ? "grid max-h-[360px] grid-cols-[repeat(auto-fill,minmax(84px,1fr))] gap-x-5 gap-y-7 pt-1.5 sm:max-h-[min(520px,50dvh)] sm:grid-cols-[repeat(auto-fill,minmax(100px,1fr))]"
            : "max-h-[300px] sm:max-h-[min(440px,50dvh)]",
        )}
      >
        {titles.map((title) =>
          view === "grid" ? (
            <Tile key={title.id} title={title} />
          ) : (
            <Row key={title.id} title={title} />
          ),
        )}
      </ul>
      {more && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-linear-to-t from-raised to-transparent"
        />
      )}
    </div>
  );
}
