"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { useSlidingPill } from "./useSlidingPill";
import { Marquee } from "@/components/ui/Marquee";

export interface TabItem<T extends string> {
  value: T;
  label: string;
  /** Shown in a small pill; zero still shows. */
  count?: number;
  /** 16px, decorative. Give every tab one, or none. */
  icon?: ReactNode;
  disabled?: boolean;
  /** A small green dot after the label: something is saved under this tab. */
  dot?: boolean;
  /** What a screen reader says for the tab, when the count needs other words. */
  ariaLabel?: string;
}

/**
 * A row of tabs in one soft track, where the chosen one is a raised white pill
 * that slides to the next. Left and Right move and choose (Home and End jump),
 * and the pill, the icon, the label and the count all change together.
 * A track that fits its tabs narrows them to stay inside the room it has.
 */
export function SegmentedTabs<T extends string>({
  items,
  value,
  onValueChange,
  size = "md",
  variant = "default",
  fullWidth = true,
  panelId,
  keepWords = false,
  className,
  ...rest
}: {
  items: readonly TabItem<T>[];
  value: T;
  onValueChange: (value: T) => void;
  size?: "md" | "sm";
  /** `filter`: the count is a badge that turns solid on the chosen tab, and the
   * tab is named "Label, 3". */
  variant?: "default" | "filter";
  /** Fills the width it is given, up to about 820px; otherwise fits its tabs. */
  fullWidth?: boolean;
  /** The id of the panel these tabs switch, if there is one. */
  panelId?: string;
  /** Every tab keeps its words beside its icon, however narrow the room. */
  keepWords?: boolean;
  className?: string;
  "aria-label": string;
}) {
  const withIcons = items.every((item) => item.icon);
  // Counts changing width (9 to 10) moves the tabs, so they are watched too.
  const shape = `${size}|${items.map((item) => `${item.label}${item.count ?? ""}`).join("|")}`;
  const { track, tabs, box, animate } = useSlidingPill(value, shape);

  // A track that fits its tabs drops the unchosen words once they no longer
  // fit the room it has, and brings them back when there is room again.
  // Kept with the shape it was measured for, so a change of words starts over.
  const [squeezed, setSqueezed] = useState({ shape: "", on: false });
  const compact = squeezed.shape === shape && squeezed.on;
  const full = useRef({ shape: "", width: 0 });
  useLayoutEffect(() => {
    const element = track.current;
    if (fullWidth || !withIcons || !element) return;
    const measure = () => {
      const parent = element.parentElement;
      // A parent with no box of its own (display: contents) gives no room.
      const room =
        parent && getComputedStyle(parent).display !== "contents"
          ? parent.clientWidth
          : element.clientWidth;
      if (!compact) {
        full.current = { shape, width: element.scrollWidth };
        if (element.scrollWidth > room + 1) setSqueezed({ shape, on: true });
      } else if (
        full.current.shape === shape &&
        full.current.width <= room + 1
      ) {
        setSqueezed({ shape, on: false });
      }
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(element);
    if (element.parentElement) watch.observe(element.parentElement);
    return () => watch.disconnect();
  }, [compact, fullWidth, withIcons, shape, track]);

  // If the track scrolls (a very narrow screen), keep the chosen tab in view.
  useEffect(() => {
    const element = track.current;
    if (element && element.scrollWidth > element.clientWidth) {
      tabs.current.get(value)?.scrollIntoView({
        inline: "nearest",
        block: "nearest",
      });
    }
  }, [value, box, track, tabs]);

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
        "relative flex [scrollbar-width:none] gap-1 overflow-x-auto rounded-md bg-hover p-1 [&::-webkit-scrollbar]:hidden",
        // A container query needs a width of its own to measure, which a track
        // that fits its tabs hasn't; that one goes by the screen instead.
        fullWidth && "@container/tabs",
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
              item.ariaLabel ??
              (hasCount
                ? `${item.label}, ${item.count}${variant === "filter" ? "" : " items"}`
                : item.label)
            }
            tabIndex={selected ? 0 : -1}
            disabled={item.disabled}
            onClick={() => onValueChange(item.value)}
            className={cn(
              "relative z-10 flex items-center justify-center gap-2 rounded-sm font-medium whitespace-nowrap text-secondary outline-none",
              // Tabs as wide as their words need room either side to stay apart.
              // Four tabs share a phone's width, so they keep less either side.
              fullWidth ? (items.length > 3 ? "px-1.5" : "px-3") : "px-4",
              // Equal shares of the width, or each as wide as its words.
              fullWidth ? "min-w-0 flex-1" : "shrink-0",
              "transition-[color,background-color,font-weight] duration-150 ease-out motion-reduce:transition-none",
              size === "sm"
                ? "h-8 rounded-[calc(var(--radius-sm)-1px)] text-[0.84375rem]"
                : "h-10 text-[0.90625rem]",
              "focus-visible:shadow-(--shadow-add-focus)",
              "disabled:pointer-events-none disabled:opacity-45",
              // Squeezed: less room around each tab, and if that is still not
              // enough the chosen one gives way and its words slide.
              compact && "!flex-auto !gap-1 !px-2",
              compact && (selected ? "!min-w-0 !shrink" : "!shrink-0"),
              selected
                ? "font-semibold text-primary"
                : "hover:bg-surface/55 hover:text-primary",
              variant === "filter" &&
                !selected &&
                item.count === 0 &&
                "text-muted",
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
                "min-w-0",
                // Narrow: only the chosen tab keeps its words, beside its icon.
                withIcons &&
                  !selected &&
                  !keepWords &&
                  (fullWidth
                    ? "@max-[32rem]/tabs:sr-only"
                    : compact && "sr-only"),
              )}
            >
              <Marquee>{item.label}</Marquee>
            </span>
            {item.dot && (
              <span
                aria-hidden="true"
                className="size-[7px] shrink-0 rounded-full bg-accent"
              />
            )}
            {hasCount && (
              <span
                aria-hidden="true"
                className={cn(
                  "rounded-full px-2 py-px text-caption leading-[18px] font-bold tabular-nums transition-colors duration-150 ease-out motion-reduce:transition-none",
                  variant === "filter"
                    ? cn(
                        "min-w-[22px] text-center text-[12px] leading-5",
                        selected
                          ? "bg-accent text-on-accent"
                          : "bg-surface text-secondary shadow-[inset_0_0_0_1px_var(--border)]",
                        // Nothing in it: quieter, but still a tab to press.
                        item.count === 0 &&
                          "bg-transparent text-muted shadow-[inset_0_0_0_1px_var(--border)]",
                      )
                    : selected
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
