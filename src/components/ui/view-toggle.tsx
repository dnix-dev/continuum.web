"use client";

import { useEffect, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { GridIcon, ListIcon } from "./icons";
import { useSlidingPill } from "./useSlidingPill";

export type View = "list" | "grid";

const OPTIONS = [
  { value: "list", label: "List view", key: "L", icon: <ListIcon /> },
  { value: "grid", label: "Grid view", key: "G", icon: <GridIcon /> },
] as const;

/**
 * List or grid, as two icons in one soft track with a white pill that slides
 * to the chosen one, like the filter tabs. Hovering or tabbing to an icon names
 * it, with its key; "L" and "G" switch the view from anywhere that isn't
 * typing or picking.
 */
export function ViewToggle({
  value,
  onValueChange,
  size = "md",
  shortcuts = true,
  className,
}: {
  value: View;
  onValueChange: (value: View) => void;
  size?: "md" | "sm";
  /** Whether the "L" and "G" keys work. */
  shortcuts?: boolean;
  className?: string;
}) {
  const { track, tabs, box, animate } = useSlidingPill(value, size);

  useEffect(() => {
    if (!shortcuts) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const wanted = OPTIONS.find(
        (option) => option.key.toLowerCase() === event.key?.toLowerCase(),
      );
      if (!wanted) return;
      const target = event.target;
      // Not while typing, picking from a menu, or under a dialog.
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
          target.closest("[role=listbox],[role=menu],[role=combobox]"))
      )
        return;
      if (document.querySelector("[aria-modal='true']")) return;
      onValueChange(wanted.value);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [shortcuts, onValueChange]);

  const move = (to: number) => {
    const next = OPTIONS[(to + OPTIONS.length) % OPTIONS.length];
    onValueChange(next.value);
    tabs.current.get(next.value)?.querySelector("button")?.focus();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const at = OPTIONS.findIndex((option) => option.value === value);
    if (event.key === "ArrowRight" || event.key === "ArrowDown") move(at + 1);
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") move(at - 1);
    else if (event.key === "Home") move(0);
    else if (event.key === "End") move(OPTIONS.length - 1);
    else return;
    event.preventDefault();
  };

  const sm = size === "sm";
  return (
    <div
      ref={track}
      role="radiogroup"
      aria-label="View"
      onKeyDown={onKeyDown}
      className={cn(
        "relative inline-flex gap-1 rounded-md bg-hover",
        // Small: the track is as tall as the buttons beside it (32px).
        sm ? "p-0.5" : "p-1 max-[1024px]:p-0.5",
        className,
      )}
    >
      {box && (
        <span
          aria-hidden="true"
          style={{ width: box.w, transform: `translateX(${box.x}px)` }}
          className={cn(
            "pointer-events-none absolute left-0 rounded-sm bg-surface shadow-(--shadow-tab)",
            sm
              ? "top-0.5 bottom-0.5"
              : "top-1 bottom-1 max-[1024px]:top-0.5 max-[1024px]:bottom-0.5",
            animate &&
              "transition-[transform,width] duration-150 ease-out motion-reduce:transition-none",
          )}
        />
      )}
      {OPTIONS.map((option, at) => {
        const selected = option.value === value;
        // The last one sits at the page edge: its tip lines up with its right
        // side, so it never reaches past the screen.
        const last = at === OPTIONS.length - 1;
        return (
          <div
            key={option.value}
            // Measured for the pill: the track's own children, not the buttons.
            ref={(element) => {
              if (element) tabs.current.set(option.value, element);
              else tabs.current.delete(option.value);
            }}
            className="group relative"
          >
            <button
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={option.label}
              tabIndex={selected ? 0 : -1}
              onClick={() => onValueChange(option.value)}
              className={cn(
                "relative z-10 flex items-center justify-center rounded-sm text-secondary outline-none",
                "transition-colors duration-150 ease-out motion-reduce:transition-none",
                sm
                  ? "size-7 rounded-[calc(var(--radius-sm)-1px)] [&_svg]:size-4"
                  : "size-10 max-[1024px]:size-7 [&_svg]:size-[18px] max-[1024px]:[&_svg]:size-3.5",
                "focus-visible:shadow-(--shadow-add-focus)",
                selected
                  ? "text-accent"
                  : "hover:bg-surface/55 hover:text-primary",
              )}
            >
              <span aria-hidden="true">{option.icon}</span>
            </button>
            {/* Its name and key: after a moment's hover, at once for the
                keyboard, and never on a touch screen. */}
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute top-full z-20 mt-1.5 rounded-sm bg-primary px-2.5 py-1.5 text-[0.75rem] leading-none font-semibold whitespace-nowrap text-bg opacity-0 transition-opacity duration-100 [@media(hover:none)]:hidden",
                last ? "right-0" : "left-1/2 -translate-x-1/2",
                "group-hover:opacity-100 group-hover:delay-300 group-has-focus-visible:opacity-100 group-has-focus-visible:delay-0 motion-reduce:transition-none",
              )}
            >
              {option.label}
              <span className="ml-1.5 opacity-60">{option.key}</span>
              <span
                className={cn(
                  "absolute -top-1 size-2 rotate-45 rounded-[1px] bg-primary",
                  last ? "right-2.5" : "left-1/2 -translate-x-1/2",
                )}
              />
            </span>
          </div>
        );
      })}
    </div>
  );
}
