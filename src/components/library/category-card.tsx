"use client";

import type { ReactNode } from "react";
import {
  BoltIcon,
  ChevronIcon,
  ClapperIcon,
  FolderIcon,
  LayersIcon,
  ScrollIcon,
  BookIcon,
  TvIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { Category } from "@/lib/libraryFilter";
import type { MediaType } from "@/types/media";

/** One icon for each built-in type; others (novels, your own) get a folder. */
const ICONS: Partial<Record<MediaType, ReactNode>> = {
  series: <TvIcon />,
  movie: <ClapperIcon />,
  collection: <LayersIcon />,
  anime: <BoltIcon />,
  manga: <BookIcon />,
  manhwa: <ScrollIcon />,
  // The same vertical-page family as manhwa.
  manhua: <ScrollIcon />,
};

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

/**
 * One type as a card: its icon, how many titles, and a bar split into done,
 * ongoing and not started with a legend of the same numbers. The whole card is
 * the link; only the states that exist are drawn.
 */
export function CategoryCard({
  category,
  href,
  onOpen,
}: {
  category: Category;
  /** The address it goes to, so it can also open in a new tab. */
  href: string;
  onOpen: () => void;
}) {
  const { label, total, done, ongoing, notStarted } = category;
  const parts = [
    {
      key: "done",
      count: done,
      word: "done",
      bar: "bg-accent",
      dot: "bg-accent",
    },
    {
      key: "ongoing",
      count: ongoing,
      word: "ongoing",
      bar: "bg-accent/40",
      dot: "bg-accent/40",
    },
    {
      key: "new",
      count: notStarted,
      word: "not started",
      bar: "bg-selected",
      dot: "bg-selected",
    },
  ].filter((part) => part.count > 0);
  const summary = parts.length
    ? parts.map((part) => `${part.count} ${part.word}`).join(", ")
    : "nothing here yet";

  return (
    <a
      href={href}
      onClick={(event) => {
        // A plain click goes there within the app; modified clicks open as links.
        if (
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.button !== 0
        )
          return;
        event.preventDefault();
        onOpen();
      }}
      aria-label={`${label}, ${plural(total, "title", "titles")}, ${summary}`}
      className={cn(
        "group flex flex-col gap-4 rounded-lg border border-border bg-surface px-[18px] pt-[18px] pb-4 shadow-(--shadow-category) outline-none",
        "transition-[translate,border-color,box-shadow,background-color] duration-150 ease-out",
        "hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-(--shadow-category-hover)",
        "active:translate-y-0 active:border-accent/30 active:bg-accent-soft/40",
        "focus-visible:shadow-(--shadow-add-focus)",
        "motion-reduce:transition-colors motion-reduce:hover:translate-y-0",
      )}
    >
      <div aria-hidden="true" className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-accent-soft text-accent-hover [&_svg]:size-[19px]">
          {ICONS[category.type] ?? <FolderIcon />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[1.0625rem] leading-snug font-semibold tracking-tight">
            {label}
          </span>
          <span className="block text-[0.8125rem] text-secondary">
            {plural(total, "title", "titles")}
          </span>
        </span>
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full text-muted transition-[background-color,color,translate] duration-150 ease-out group-hover:translate-x-0.5 group-hover:bg-accent-soft group-hover:text-accent-hover motion-reduce:transition-colors motion-reduce:group-hover:translate-x-0 [&_svg]:size-4 [&_svg]:stroke-[2.2]">
          <ChevronIcon />
        </span>
      </div>
      {/* The numbers are in the link's name, so the bar and legend are for the eye. */}
      <div aria-hidden="true" className="flex h-2 gap-[3px]">
        {parts.length ? (
          parts.map((part) => (
            <span
              key={part.key}
              style={{ flexGrow: part.count }}
              className={cn("min-w-2 rounded-full", part.bar)}
            />
          ))
        ) : (
          <span className="flex-1 rounded-full bg-selected" />
        )}
      </div>
      <ul
        aria-hidden="true"
        className="flex flex-wrap gap-x-3.5 gap-y-1.5 text-[0.78125rem] text-secondary"
      >
        {parts.length ? (
          parts.map((part) => (
            <li key={part.key} className="flex items-center gap-1.5">
              <span className={cn("size-2 rounded-full", part.dot)} />
              {part.count} {part.word}
            </li>
          ))
        ) : (
          <li className="text-muted">Nothing here yet</li>
        )}
      </ul>
    </a>
  );
}
