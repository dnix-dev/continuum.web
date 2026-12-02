"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";

export interface TabItem<T extends string> {
  value: T;
  label: string;
  /** Shown in a small pill; zero still shows. */
  count?: number;
  /** 16px, decorative. Give every tab one, or none. */
  icon?: ReactNode;
  disabled?: boolean;
}

/**
 * A row of tabs in one soft track, where the chosen one is a raised white pill
 * that slides to the next. Left and Right move and choose (Home and End jump),
 * and the pill, the icon, the label and the count all change together.
 */
export function SegmentedTabs<T extends string>({
  items,
  value,
  onValueChange,
  size = "md",
  fullWidth = true,
  panelId,
  className,
  ...rest
}: {
  items: readonly TabItem<T>[];
  value: T;
  onValueChange: (value: T) => void;
  size?: "md" | "sm";
  /** Fills the width it is given, up to about 820px; otherwise fits its tabs. */
  fullWidth?: boolean;
  /** The id of the panel these tabs switch, if there is one. */
  panelId?: string;
  className?: string;
  "aria-label": string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const tabs = useRef(new Map<string, HTMLButtonElement>());
  const [box, setBox] = useState<{ x: number; w: number }>();
  // The pill is placed without sliding the first time.
  const [animate, setAnimate] = useState(false);
  const withIcons = items.every((item) => item.icon);
  // Counts changing width (9 to 10) moves the tabs, so they are watched too.
  const shape = items
    .map((item) => `${item.label}${item.count ?? ""}`)
    .join("|");

  const measure = useCallback(() => {
    const tab = tabs.current.get(value);
    if (tab) setBox({ x: tab.offsetLeft, w: tab.offsetWidth });
  }, [value]);

  useLayoutEffect(() => {
    measure();
  }, [measure, shape, size]);

  useEffect(() => {
    // After the first placement, so it doesn't slide in from nowhere.
    const frame = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const watch = new ResizeObserver(measure);
    watch.observe(element);
    // Late fonts change the words' widths.
    void document.fonts?.ready.then(measure);
    return () => watch.disconnect();
  }, [measure]);

  // If the track scrolls (a very narrow screen), keep the chosen tab in view.
  useEffect(() => {
    const element = track.current;
    if (element && element.scrollWidth > element.clientWidth) {
      tabs.current.get(value)?.scrollIntoView({
        inline: "nearest",
        block: "nearest",
      });
    }
  }, [value, box]);

  const move = (to: number) => {
    const enabled = items.filter((item) => !item.disabled);
    if (!enabled.length) return;
    const next = enabled[(to + enabled.length) % enabled.length];
    onValueChange(next.value);
    tabs.current.get(next.value)?.focus();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const enabled = items.filter((item) => !item.disabled);
    const at = enabled.findIndex((item) => item.value === value);
    if (event.key === "ArrowRight") move(at + 1);
    else if (event.key === "ArrowLeft") move(at - 1);
    else if (event.key === "Home") move(0);
    else if (event.key === "End") move(enabled.length - 1);
    else return;
    event.preventDefault();
  };

  return (
    <div
      ref={track}
      role="tablist"
      aria-label={rest["aria-label"]}
      onKeyDown={onKeyDown}
      className={cn(
        "@container/tabs relative flex [scrollbar-width:none] gap-1 overflow-x-auto rounded-md bg-hover p-1 [&::-webkit-scrollbar]:hidden",
        fullWidth ? "w-full max-w-[820px]" : "w-fit",
        className,
      )}
    >
      {/* The white pill, behind the tabs, slid with a transform. */}
      {box && (
        <span
          aria-hidden="true"
          style={{ width: box.w, transform: `translateX(${box.x}px)` }}
          className={cn(
            "pointer-events-none absolute top-1 bottom-1 left-0 rounded-sm bg-surface shadow-(--shadow-tab)",
            animate &&
              "transition-[transform,width] duration-150 ease-out motion-reduce:transition-none",
          )}
        />
      )}
      {items.map((item) => {
        const selected = item.value === value;
        const hasCount = item.count !== undefined;
        return (
          <button
            key={item.value}
            ref={(element) => {
              if (element) tabs.current.set(item.value, element);
              else tabs.current.delete(item.value);
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={panelId}
            // Said whole even when the label is hidden to save room.
            aria-label={
              hasCount ? `${item.label}, ${item.count} items` : item.label
            }
            tabIndex={selected ? 0 : -1}
            disabled={item.disabled}
            onClick={() => onValueChange(item.value)}
            className={cn(
              "relative z-10 flex min-w-0 flex-1 items-center justify-center gap-2 rounded-sm px-3 font-medium whitespace-nowrap text-secondary outline-none",
              "transition-[color,background-color,font-weight] duration-150 ease-out motion-reduce:transition-none",
              size === "sm"
                ? "h-8 rounded-[calc(var(--radius-sm)-1px)] text-[0.84375rem]"
                : "h-10 text-[0.90625rem]",
              "focus-visible:shadow-(--shadow-add-focus)",
              "disabled:pointer-events-none disabled:opacity-45",
              selected
                ? "font-semibold text-primary"
                : "hover:bg-surface/55 hover:text-primary",
            )}
          >
            {item.icon && (
              <span
                aria-hidden="true"
                className={cn(
                  "shrink-0 transition-colors duration-150 ease-out motion-reduce:transition-none [&_svg]:size-4",
                  selected && "text-accent",
                )}
              >
                {item.icon}
              </span>
            )}
            <span
              className={cn(
                "truncate",
                // Narrow: only the chosen tab keeps its words, beside its icon.
                withIcons && !selected && "@max-[32rem]/tabs:sr-only",
              )}
            >
              {item.label}
            </span>
            {hasCount && (
              <span
                aria-hidden="true"
                className={cn(
                  "rounded-full px-2 py-px text-caption leading-[18px] font-bold tabular-nums transition-colors duration-150 ease-out motion-reduce:transition-none",
                  selected
                    ? "bg-accent-soft text-accent"
                    : "bg-selected text-secondary",
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
