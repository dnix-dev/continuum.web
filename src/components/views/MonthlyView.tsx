"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { SortIcon } from "@/components/ui/icons";
import { Select } from "@/components/ui/Select";
import { useLibrary } from "@/context/LibraryProvider";
import { typeInfo, typeLabel } from "@/lib/mediaTypes";
import type { MediaType } from "@/types/media";
import {
  monthKeyOf,
  monthLabel,
  monthlyActivity,
  sortMonthTitles,
  type MonthSort,
} from "@/lib/monthly";
import { LayoutToggle } from "./LayoutToggle";
import { MonthPicker } from "./MonthPicker";
import { TitleGrid } from "./TitleGrid";

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

const SORTS: { value: MonthSort; label: string }[] = [
  { value: "most", label: "Most marked" },
  { value: "latest", label: "Last marked" },
  { value: "az", label: "A to Z" },
  { value: "za", label: "Z to A" },
  { value: "year-new", label: "Year, newest first" },
  { value: "year-old", label: "Year, oldest first" },
];

type Kind = "all" | "watch" | "read" | "other";

/** A switch option: the name, with how many entries it holds. */
const option = (value: Kind, name: string, count?: number) => ({
  value,
  label: (
    <span className="flex items-center gap-1.5">
      {name}
      {count !== undefined && (
        <span className="text-caption font-semibold text-accent">{count}</span>
      )}
    </span>
  ),
});

/** What you watched and read in a month, picked with the arrows. */
export function MonthlyView() {
  const { library } = useLibrary();
  const { months, undated } = monthlyActivity(library);
  const now = monthKeyOf(new Date());
  // Opens on the newest month with something in it, so the page is never
  // empty at first just because this month has nothing yet.
  const [key, setKey] = useState(months[0]?.key ?? now);
  const month = months.find((m) => m.key === key);
  const [sort, setSort] = useState<MonthSort>("most");
  const [chosen, setKind] = useState<Kind>("all");
  // "Other" only exists in months that have some; elsewhere it falls back to All.
  const kind = chosen === "other" && !month?.other ? "all" : chosen;
  const groupOf = (type: MediaType): Kind => {
    const action = typeInfo(type).action;
    return action === "watch" || action === "read" ? action : "other";
  };
  // Of the titles marked that month, by what is done with them.
  const titles = sortMonthTitles(
    month?.titles.filter(
      ({ item }) => kind === "all" || groupOf(item.type) === kind,
    ) ?? [],
    sort,
  );

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-large-title font-semibold">Monthly</h1>
          <p className="text-secondary">
            What you watched and read, month by month.
          </p>
        </div>
        <LayoutToggle />
      </header>

      <MonthPicker
        value={key}
        now={now}
        active={new Set(months.map((m) => m.key))}
        firstYear={Number(months.at(-1)?.key.slice(0, 4) ?? now.slice(0, 4))}
        onChange={setKey}
      />

      {month ? (
        <>
          {/* The switch and the sort side by side, stacked on a narrow screen. */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="min-w-0 sm:flex-1">
              <SegmentedControl
                // The same soft track as the status switch on All Library.
                className="bg-hover [&_label]:font-semibold [&_label:has(:checked)]:text-primary"
                name="monthly-kind"
                options={[
                  option("all", "All"),
                  option("watch", "Watched", month.watched),
                  option("read", "Read", month.read),
                  ...(month.other > 0
                    ? [option("other", "Other", month.other)]
                    : []),
                ]}
                value={kind}
                onChange={setKind}
              />
            </div>
            <div className="sm:w-56 sm:shrink-0">
              <Select
                prefix="Sort"
                leadingIcon={<SortIcon />}
                aria-label="Sort by"
                value={sort}
                onValueChange={(next) => setSort(next as MonthSort)}
                options={SORTS}
              />
            </div>
          </div>
          {titles.length ? (
            <TitleGrid
              titles={titles.map(({ item, count }) => {
                const unit = typeInfo(item.type).unit;
                return {
                  item,
                  detail: [
                    typeLabel(item.type),
                    unit ? plural(count, unit, `${unit}s`) : "watched",
                  ].join(" · "),
                };
              })}
            />
          ) : (
            <p className="py-8 text-center text-secondary">
              Nothing in this group for {monthLabel(key)}.
            </p>
          )}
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
