"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/icons";
import { IconButton } from "@/components/ui/IconButton";
import { Select } from "@/components/ui/Select";
import { monthLabel, nextMonth } from "@/lib/monthly";

const monthName = (month: number) =>
  new Date(2000, month - 1, 1).toLocaleDateString(undefined, {
    month: "long",
  });

/**
 * Pick a month with the arrows, or jump straight to any month and year. Months
 * that have something in them are marked, and none past `now` can be chosen.
 */
export function MonthPicker({
  value,
  now,
  active,
  firstYear,
  onChange,
}: {
  /** "2026-03" */
  value: string;
  /** The current month, in the same form: the last one on offer. */
  now: string;
  /** Months that have something marked in them. */
  active: Set<string>;
  /** The earliest year to offer. */
  firstYear: number;
  onChange: (key: string) => void;
}) {
  const [year, month] = value.split("-").map(Number);
  const lastYear = Number(now.slice(0, 4));
  const years = Array.from(
    { length: Math.max(lastYear, year) - Math.min(firstYear, year) + 1 },
    (_, i) => Math.max(lastYear, year) - i,
  );
  const keyOf = (y: number, m: number) => `${y}-${String(m).padStart(2, "0")}`;
  // Changing the year can land past now; stay at the latest month there is.
  const clamp = (key: string) => (key > now ? now : key);

  return (
    <div className="flex items-center justify-between gap-2 rounded-lg bg-surface p-2 shadow-sm">
      <IconButton
        label="Previous month"
        onClick={() => onChange(nextMonth(value, -1))}
      >
        <ChevronLeftIcon />
      </IconButton>
      <div className="flex min-w-0 items-center gap-2">
        {/* Read out when the month changes. */}
        <span className="sr-only" aria-live="polite">
          {monthLabel(value)}
        </span>
        <div className="w-40">
          <Select
            showAll
            aria-label="Month"
            value={String(month)}
            onValueChange={(next) => onChange(clamp(keyOf(year, Number(next))))}
            options={Array.from({ length: 12 }, (_, i) => i + 1).map((m) => {
              const key = keyOf(year, m);
              return {
                value: String(m),
                // A dot marks the months with something in them.
                label: `${monthName(m)}${active.has(key) ? " •" : ""}`,
                disabled: key > now,
              };
            })}
          />
        </div>
        <div className="w-28">
          <Select
            aria-label="Year"
            value={String(year)}
            onValueChange={(next) =>
              onChange(clamp(keyOf(Number(next), month)))
            }
            options={years.map((y) => ({ value: String(y), label: String(y) }))}
          />
        </div>
      </div>
      <IconButton
        label="Next month"
        disabled={value >= now}
        className="disabled:opacity-40"
        onClick={() => onChange(nextMonth(value, 1))}
      >
        <ChevronRightIcon />
      </IconButton>
    </div>
  );
}
