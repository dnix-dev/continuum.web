"use client";

import { Popover } from "@base-ui/react/popover";
import { useState } from "react";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { LOCALE } from "@/lib/locale";
import { monthLabel, nextMonth } from "@/lib/monthly";

const monthName = (month: number, style: "short" | "long") =>
  new Date(2000, month - 1, 1).toLocaleDateString(LOCALE, { month: style });

const keyOf = (year: number, month: number) =>
  `${year}-${String(month).padStart(2, "0")}`;

/** The previous and next arrows, one soft track holding both. */
function Arrow({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-10 items-center justify-center rounded-sm text-secondary transition-colors duration-150 outline-none hover:bg-surface hover:text-primary hover:shadow-(--shadow-tab) focus-visible:shadow-(--shadow-add-focus) disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none [&_svg]:size-[17px] [&_svg]:stroke-[2.2]"
    >
      {children}
    </button>
  );
}

/**
 * The "when" of the Monthly page: previous and next month together, the month
 * as a button that opens a year and a grid of months (a dot marks the ones with
 * something in them; none after this month), and a jump back to this month.
 */
export function MonthSwitcher({
  value,
  now,
  active,
  firstYear,
  onChange,
}: {
  /** "2026-03" */
  value: string;
  /** This month, the last one on offer. */
  now: string;
  /** Months that have something marked in them. */
  active: Set<string>;
  firstYear: number;
  onChange: (key: string) => void;
}) {
  const year = Number(value.slice(0, 4));
  const [open, setOpen] = useState(false);
  // The year the grid is showing, which can move without choosing a month.
  const [shown, setShown] = useState(year);
  const lastYear = Number(now.slice(0, 4));
  const choose = (key: string) => {
    onChange(key);
    setOpen(false);
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5 max-lg:gap-1.5">
      <div className="flex gap-1 rounded-md bg-hover p-1 max-lg:p-0.5 max-lg:[&>button]:size-8 max-lg:[&>button_svg]:size-4">
        <Arrow
          label="Previous month"
          onClick={() => onChange(nextMonth(value, -1))}
        >
          <ChevronLeftIcon />
        </Arrow>
        <Arrow
          label="Next month"
          disabled={value >= now}
          onClick={() => onChange(nextMonth(value, 1))}
        >
          <ChevronRightIcon />
        </Arrow>
      </div>

      <Popover.Root
        open={open}
        onOpenChange={(next) => {
          // Opens on the year being looked at.
          if (next) setShown(year);
          setOpen(next);
        }}
      >
        <Popover.Trigger
          aria-label={`${monthLabel(value)}. Choose a month`}
          className="group flex h-10 items-center gap-2 rounded-md border border-border bg-surface px-3.5 text-[1.0625rem] max-lg:h-9 max-lg:gap-1.5 max-lg:px-2.5 max-lg:text-[14px] font-bold tracking-tight transition-[border-color,box-shadow] duration-150 outline-none hover:border-accent/30 focus-visible:shadow-(--shadow-add-focus) data-popup-open:border-accent data-popup-open:shadow-(--shadow-field-focus) motion-reduce:transition-none"
        >
          {monthLabel(value)}
          {active.has(value) && (
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-accent"
            />
          )}
          <span
            aria-hidden="true"
            className="text-secondary transition-transform duration-150 group-data-popup-open:rotate-180 group-data-popup-open:text-accent motion-reduce:transition-none [&_svg]:size-4"
          >
            <ChevronDownIcon />
          </span>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner sideOffset={6} align="start" className="z-50">
            <Popover.Popup
              aria-label="Choose a month"
              className="w-72 origin-(--transform-origin) rounded-md border border-border bg-surface p-3 shadow-(--shadow-pop) transition-[opacity,scale] duration-150 outline-none data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none"
            >
              <div className="mb-2 flex items-center justify-between">
                <Arrow
                  label="Earlier year"
                  disabled={shown <= Math.min(firstYear, year)}
                  onClick={() => setShown(shown - 1)}
                >
                  <ChevronLeftIcon />
                </Arrow>
                <span className="font-bold" aria-live="polite">
                  {shown}
                </span>
                <Arrow
                  label="Later year"
                  disabled={shown >= lastYear}
                  onClick={() => setShown(shown + 1)}
                >
                  <ChevronRightIcon />
                </Arrow>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => {
                  const key = keyOf(shown, m);
                  const chosen = key === value;
                  return (
                    <button
                      key={m}
                      type="button"
                      disabled={key > now}
                      aria-pressed={chosen}
                      aria-label={`${monthName(m, "long")} ${shown}${active.has(key) ? ", has activity" : ""}`}
                      onClick={() => choose(key)}
                      className={cn(
                        "relative flex h-10 items-center justify-center rounded-sm text-body transition-colors duration-150 outline-none focus-visible:shadow-(--shadow-add-focus) disabled:pointer-events-none disabled:text-muted disabled:opacity-60 motion-reduce:transition-none",
                        chosen
                          ? "bg-accent-soft font-bold text-accent-hover"
                          : "hover:bg-hover",
                      )}
                    >
                      {monthName(m, "short")}
                      {active.has(key) && (
                        <span
                          aria-hidden="true"
                          className="absolute right-2 bottom-1.5 size-1 rounded-full bg-accent"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>

      <button
        type="button"
        disabled={value === now}
        aria-current={value === now ? "date" : undefined}
        onClick={() => onChange(now)}
        className="flex h-10 items-center rounded-md bg-accent-soft px-3.5 max-lg:h-9 max-lg:px-2.5 max-lg:text-[13px] text-body font-semibold text-accent-hover transition-colors duration-150 outline-none hover:bg-accent/20 focus-visible:shadow-(--shadow-add-focus) disabled:cursor-default disabled:hover:bg-accent-soft motion-reduce:transition-none"
      >
        This month
      </button>
    </div>
  );
}
