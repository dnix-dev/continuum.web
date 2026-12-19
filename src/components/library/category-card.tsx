"use client";

import type { ReactNode } from "react";
import { ChevronIcon } from "@/components/ui/icons";
import { TypeIcon } from "@/components/ui/type-icon";
import { cn } from "@/lib/cn";
import type { Category } from "@/lib/libraryFilter";
import { Marquee } from "@/components/ui/Marquee";

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

/** The one look of an entry in a hover or focus: the accent line and its ring. */
const ENTRY =
  "group relative rounded-[20px] bg-surface shadow-[inset_0_0_0_1px_var(--border)] outline-none transition-[box-shadow,background-color] duration-150 ease-out hover:shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_3px_var(--ring)] focus-visible:shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_3px_var(--ring)] active:bg-accent-soft motion-reduce:transition-none";

/** The tile holding the type's icon: 48px, or 36px on a tablet or phone. */
function Tile({ icon }: { icon: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-9 shrink-0 items-center justify-center rounded-[11px] bg-accent-soft text-accent shadow-[inset_0_0_0_1px_var(--accent-line)] lg:size-12 lg:rounded-[14px] [&_svg]:size-[18px] lg:[&_svg]:size-[22px]"
    >
      {icon}
    </span>
  );
}

/** The arrow, on a desktop only: tinted when the entry is hovered or focused. */
function Chevron() {
  return (
    <span
      aria-hidden="true"
      className="flex size-9 shrink-0 items-center justify-center rounded-[12px] text-secondary transition-colors duration-150 ease-out group-hover:bg-accent-soft group-hover:text-accent-hover group-focus-visible:bg-accent-soft group-focus-visible:text-accent-hover motion-reduce:transition-none max-lg:hidden [&_svg]:size-[18px]"
    >
      <ChevronIcon />
    </span>
  );
}

/** Done, ongoing and not started as one bar, sized by their counts. */
function StageBar({ category }: { category: Category }) {
  const { done, ongoing, notStarted, total } = category;
  const parts = [
    { key: "done", count: done, bar: "bg-(--success)" },
    { key: "ongoing", count: ongoing, bar: "bg-(--mid)" },
    { key: "new", count: notStarted, bar: "bg-selected" },
  ].filter((part) => part.count > 0);
  return (
    <span
      role="img"
      aria-label={`${done} Done, ${ongoing} Ongoing, ${notStarted} Not started`}
      className="flex h-2 gap-0.5 overflow-hidden rounded-[4px] bg-selected"
    >
      {total > 0 &&
        parts.map((part) => (
          <span
            key={part.key}
            style={{ flexGrow: part.count }}
            className={cn("min-w-0 basis-0", part.bar)}
          />
        ))}
    </span>
  );
}

/** The counts in words, each with its dot; none that are zero. */
function Legend({
  category,
  className,
}: {
  category: Category;
  className?: string;
}) {
  const items = [
    { key: "done", count: category.done, word: "Done", dot: "bg-(--success)" },
    {
      key: "ongoing",
      count: category.ongoing,
      word: "Ongoing",
      dot: "bg-(--mid)",
    },
    {
      key: "new",
      count: category.notStarted,
      word: "Not started",
      dot: "bg-muted/50",
    },
  ].filter((item) => item.count > 0);
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex flex-wrap content-start gap-x-3.5 gap-y-1 text-[13px] text-secondary",
        className,
      )}
    >
      {items.length ? (
        items.map((item) => (
          <span
            key={item.key}
            className="flex items-center gap-1.5 whitespace-nowrap"
          >
            <span className={cn("size-2 rounded-full", item.dot)} />
            <span>
              <b className="font-semibold text-primary">{item.count}</b>{" "}
              {item.word}
            </span>
          </span>
        ))
      ) : (
        <span>No titles yet</span>
      )}
    </span>
  );
}

/**
 * One type as an entry, in a grid or a list: its icon, name and how many
 * titles, then a bar split into done, ongoing and not started with the same
 * numbers in words, and the share that is done. The whole entry is one link.
 */
export function CategoryCard({
  category,
  href,
  onOpen,
  icon,
  groupCount,
  layout = "grid",
}: {
  category: Category;
  /** Instead of the type's own icon, for an entry that isn't a type. */
  icon?: ReactNode;
  /** The address it goes to, so it can also open in a new tab. */
  href: string;
  onOpen: () => void;
  /** For the Groups entry: how many groups the titles are in. */
  groupCount?: number;
  /** A card in a grid, or one row of a list. */
  layout?: "grid" | "list";
}) {
  const { label, total, done } = category;
  const percent = total ? Math.round((done / total) * 100) : 0;
  const count = plural(total, "title", "titles");
  const mark = <Tile icon={icon ?? <TypeIcon type={category.type} />} />;
  const name = (
    <span aria-hidden="true" className="min-w-0">
      <span className="block min-w-0 text-base leading-tight font-bold">
        <Marquee>
          {label}
          {/* The Groups entry says how many groups, beside its name. */}
          {groupCount !== undefined && (
            <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-soft px-1 align-top text-xs font-semibold tabular-nums text-accent shadow-[inset_0_0_0_1px_var(--accent-line)]">
              {groupCount}
            </span>
          )}
        </Marquee>
      </span>
      <span className="mt-0.5 block min-w-0 text-[13.5px] text-secondary">
        <Marquee>{count}</Marquee>
      </span>
    </span>
  );

  const link = {
    href,
    "aria-label": [
      label,
      groupCount !== undefined && plural(groupCount, "group", "groups"),
      count,
      `${percent}% done`,
    ]
      .filter(Boolean)
      .join(", "),
    onClick: (event: React.MouseEvent) => {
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
    },
  };

  if (layout === "list") {
    return (
      <a
        {...link}
        className={cn(
          ENTRY,
          "grid min-h-[84px] items-center gap-x-2.5 gap-y-3 p-3",
          "grid-cols-[36px_minmax(0,1fr)_auto]",
          "min-[720px]:grid-cols-[36px_150px_minmax(0,1fr)_56px] min-[720px]:gap-x-3.5 min-[720px]:p-3.5",
          "min-[1024px]:grid-cols-[48px_190px_minmax(0,1fr)_64px_36px] min-[1024px]:gap-x-4",
        )}
      >
        {mark}
        {name}
        {/* Phone: its own row under the rest. */}
        <span className="flex min-w-0 flex-col gap-2 max-[719.98px]:order-last max-[719.98px]:col-span-full">
          <StageBar category={category} />
          <Legend category={category} />
        </span>
        <span
          aria-hidden="true"
          className="text-right leading-tight tabular-nums"
        >
          <span
            className={cn(
              "block text-lg font-bold tracking-tight min-[720px]:text-xl",
              percent === 0 && "text-muted",
            )}
          >
            {percent}%
          </span>
          <span className="hidden text-xs text-secondary min-[720px]:block">
            Done
          </span>
        </span>
        <Chevron />
      </a>
    );
  }

  return (
    <a
      {...link}
      className={cn(ENTRY, "flex h-full flex-col p-3 min-[720px]:p-4")}
    >
      <span className="flex items-center gap-2.5 min-[720px]:gap-3">
        {mark}
        <span className="min-w-0 flex-1">{name}</span>
        <Chevron />
      </span>
      <span
        aria-hidden="true"
        className="mt-4 mb-2.5 flex items-baseline justify-between tabular-nums"
      >
        <span>
          <span
            className={cn(
              "text-2xl font-bold tracking-tight min-[720px]:text-[28px]",
              percent === 0 && "text-muted",
            )}
          >
            {percent}%
          </span>
          <span className="ml-[5px] text-[13px] font-semibold text-secondary">
            Done
          </span>
        </span>
        <span className="hidden text-[13px] text-secondary min-[720px]:inline">
          {done} of {total}
        </span>
      </span>
      <StageBar category={category} />
      <Legend category={category} className="mt-3 flex-1" />
    </a>
  );
}
