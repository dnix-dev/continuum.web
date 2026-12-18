"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { InfoButton, Note, type Notes } from "@/components/group/ShareNote";
import { cn } from "@/lib/cn";

const RING = "outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";

/** A title with its ⓘ, the control under it, and the note under that. */
export function SettingRow({
  id,
  title,
  titleId,
  notes,
  note,
  children,
}: {
  id: string;
  title: string;
  titleId: string;
  notes: Notes;
  note: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="@container mt-3">
      <div className="mb-1.5 flex items-center gap-1.5">
        <h3 id={titleId} className="text-[13px] font-bold text-primary">
          {title}
        </h3>
        <InfoButton id={id} title={title} notes={notes} />
      </div>
      {children}
      <Note id={id} notes={notes} className="mt-1.5">
        {note}
      </Note>
    </section>
  );
}

export type Segment<T extends string> = {
  value: T;
  /** The short word on the segment. */
  label: string;
  /** The full name, for screen readers and the tooltip. */
  name: string;
  icon: ReactNode;
};

/**
 * Two or three choices in a track, one picked: a radio group with arrow keys.
 * The picked one is a raised pill in the accent, not a solid fill.
 */
export function Segmented<T extends string>({
  items,
  value,
  onChange,
  labelledBy,
}: {
  items: Segment<T>[];
  value: T;
  onChange: (value: T) => void;
  labelledBy: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const forward = event.key === "ArrowRight" || event.key === "ArrowDown";
    const back = event.key === "ArrowLeft" || event.key === "ArrowUp";
    if (!forward && !back) return;
    event.preventDefault();
    const at = items.findIndex((item) => item.value === value);
    const next = (at + (forward ? 1 : -1) + items.length) % items.length;
    onChange(items[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      onKeyDown={move}
      className="flex gap-0.5 rounded-[12px] bg-hover p-[3px]"
    >
      {items.map((item, at) => {
        const on = item.value === value;
        return (
          <button
            key={item.value}
            ref={(node) => {
              refs.current[at] = node;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={item.name}
            title={item.name}
            tabIndex={on ? 0 : -1}
            onClick={() => !on && onChange(item.value)}
            className={cn(
              RING,
              "flex h-10 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-[9px] px-1 text-[13px] font-semibold whitespace-nowrap transition-[background-color,color,box-shadow] duration-(--dur-fast) ease-(--ease) motion-reduce:transition-none sm:h-[34px] [&_svg]:size-3.5",
              on
                ? "bg-raised text-(--accent-strong) shadow-(--shadow-deck-pill)"
                : "text-secondary hover:text-primary",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "flex shrink-0 @max-[299px]:hidden",
                on ? "text-accent" : "text-muted",
              )}
            >
              {item.icon}
            </span>
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
