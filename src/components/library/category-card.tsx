"use client";

import type { ReactNode } from "react";
import { ChevronIcon } from "@/components/ui/icons";
import { TypeIcon } from "@/components/ui/type-icon";
import { cn } from "@/lib/cn";
import type { Category } from "@/lib/libraryFilter";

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
  icon,
  groupCount,
}: {
  category: Category;
  /** Instead of the type's own icon, for a card that isn't a type. */
  icon?: ReactNode;
  /** The address it goes to, so it can also open in a new tab. */
  href: string;
  onOpen: () => void;
  /** For the Groups card: how many groups the titles are in. */
  groupCount?: number;
}) {
  const { label, total, done, ongoing, notStarted } = category;
  // "3 groups · 9 titles" for the card of groups, else just the titles.
  const count = [
    groupCount !== undefined && plural(groupCount, "group", "groups"),
    plural(total, "title", "titles"),
  ]
    .filter(Boolean)
    .join(" · ");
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
      aria-label={`${label}, ${count}, ${summary}`}
      className={cn(
        "group flex flex-col gap-4 rounded-lg border border-border bg-surface px-[18px] pt-[18px] pb-4 shadow-(--shadow-category) outline-none",
        "max-lg:gap-2.5 max-lg:rounded-[calc(var(--radius-md)+2px)] max-lg:p-3",
        "transition-[translate,border-color,box-shadow,background-color] duration-150 ease-out",
        "hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-(--shadow-category-hover)",
        "active:translate-y-0 active:border-accent/30 active:bg-accent-soft/40",
        "focus-visible:shadow-(--shadow-add-focus)",
        "motion-reduce:transition-colors motion-reduce:hover:translate-y-0",
      )}
    >
      <div
        aria-hidden="true"
        className="flex items-center gap-3 max-lg:gap-2.5"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-accent-soft text-accent-hover max-lg:size-8 max-lg:rounded-[10px] [&_svg]:size-[19px] max-lg:[&_svg]:size-4">
          {icon ?? <TypeIcon type={category.type} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[1.0625rem] leading-snug font-semibold tracking-tight max-lg:text-[14px]">
            {label}
          </span>
          <span className="block text-[0.8125rem] text-secondary max-lg:text-[12px] max-lg:leading-4">
            {count}
          </span>
        </span>
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full text-muted transition-[background-color,color,translate] duration-150 ease-out group-hover:translate-x-0.5 group-hover:bg-accent-soft group-hover:text-accent-hover motion-reduce:transition-colors motion-reduce:group-hover:translate-x-0 [&_svg]:size-4 [&_svg]:stroke-[2.2]">
          <ChevronIcon />
        </span>
      </div>
      {/* The numbers are in the link's name, so the bar and legend are for the eye. */}
      <div aria-hidden="true" className="flex h-2 gap-[3px] max-lg:h-1.5">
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
      {/* Always one line: on a narrow card the words shrink to fit it. */}
      <ul
        aria-hidden="true"
        className="@container flex gap-x-2.5 whitespace-nowrap text-secondary *:text-[min(0.78125rem,4.4cqw)] max-lg:leading-4 max-lg:*:text-[min(11.5px,4.4cqw)]"
      >
        {parts.length ? (
          parts.map((part) => (
            <li key={part.key} className="flex items-center gap-1">
              <span
                className={cn("size-2 rounded-full max-lg:size-1.5", part.dot)}
              />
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
