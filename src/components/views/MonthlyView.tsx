"use client";

import { useState } from "react";
import { LibraryItem } from "@/components/layout/LibraryItem";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/icons";
import { IconButton } from "@/components/ui/IconButton";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { typeInfo, typeLabel } from "@/lib/mediaTypes";
import {
  monthKeyOf,
  monthLabel,
  monthlyActivity,
  nextMonth,
} from "@/lib/monthly";
import { statusOf } from "@/lib/status";

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

function Tile({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg bg-surface p-4 shadow-sm">
      <span className="text-caption text-secondary">{label}</span>
      <span className="text-large-title font-semibold text-accent">
        {value}
      </span>
    </div>
  );
}

/** What you watched and read in a month, picked with the arrows. */
export function MonthlyView() {
  const { library } = useLibrary();
  const { showView } = useView();
  const { months, undated } = monthlyActivity(library);
  const now = monthKeyOf(new Date());
  const [key, setKey] = useState(now);
  const month = months.find((m) => m.key === key);
  // No going on into the future; nothing is there yet.
  const atNow = key >= now;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-large-title font-semibold">Monthly</h1>
        <p className="text-secondary">
          What you watched and read, month by month.
        </p>
      </header>

      <div className="flex items-center justify-between gap-2 rounded-lg bg-surface p-2 shadow-sm">
        <IconButton
          label="Previous month"
          onClick={() => setKey(nextMonth(key, -1))}
        >
          <ChevronLeftIcon />
        </IconButton>
        <h2 className="text-title font-semibold" aria-live="polite">
          {monthLabel(key)}
        </h2>
        <IconButton
          label="Next month"
          disabled={atNow}
          className="disabled:opacity-40"
          onClick={() => setKey(nextMonth(key, 1))}
        >
          <ChevronRightIcon />
        </IconButton>
      </div>

      {month ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Tile label="Watched" value={month.watched} />
            <Tile label="Read" value={month.read} />
            {month.other > 0 && <Tile label="Other" value={month.other} />}
          </div>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-2">
            {month.titles.map(({ item, count }) => {
              const unit = typeInfo(item.type).unit;
              return (
                <li key={item.id}>
                  <LibraryItem
                    posterId={item.id}
                    posterUrl={item.posterUrl}
                    title={item.title}
                    detail={[
                      typeLabel(item.type),
                      unit ? plural(count, unit, `${unit}s`) : "watched",
                    ].join(" · ")}
                    status={statusOf(item.entries)}
                    active={false}
                    collapsed={false}
                    onSelect={() => showView({ name: "media", id: item.id })}
                  />
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <p className="py-8 text-center text-secondary">
          Nothing marked in {monthLabel(key)}.
        </p>
      )}

      {undated > 0 && (
        <p className="text-caption text-muted">
          {plural(undated, "entry was", "entries were")} marked without a date,
          so they aren&apos;t counted here.
        </p>
      )}
    </div>
  );
}
