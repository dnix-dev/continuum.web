"use client";

import { groupsOf } from "@/lib/membership";
import { useLayoutEffect, useRef, useState } from "react";
import { MonthlyTour } from "@/components/tour/MonthlyTour";
import { DayHeader, MonthRow } from "@/components/monthly/day-group";
import { MonthSwitcher } from "@/components/monthly/month-switcher";
import {
  BookIcon,
  CategoryIcon,
  GridIcon,
  SortIcon,
  TvIcon,
} from "@/components/ui/icons";
import { Select } from "@/components/ui/Select";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { typeInfo, typeLabel } from "@/lib/mediaTypes";
import { progressLabel } from "@/lib/progressLabel";
import {
  monthKeyOf,
  monthLabel,
  monthlyActivity,
  sortMonthTitles,
  type MonthSort,
} from "@/lib/monthly";
import type { MediaType } from "@/types/media";
import { cn } from "@/lib/cn";
import { LayoutToggle } from "./LayoutToggle";
import { SMALL_SELECT, SMALL_TABS, SMALL_TOGGLE } from "./smallControls";
import { TitleGrid } from "./TitleGrid";
import { useLayoutChoice } from "./useLibraryLayout";

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

const SORTS: { value: MonthSort; label: string }[] = [
  { value: "latest", label: "Recently marked" },
  { value: "most", label: "Most marked" },
  { value: "az", label: "A to Z" },
  { value: "za", label: "Z to A" },
  { value: "year-new", label: "Year, newest first" },
  { value: "year-old", label: "Year, oldest first" },
];

type Kind = "all" | "watch" | "read" | "other";

/** "30 titles | 42 watched | 104 read" */
function MonthTotals({
  titles,
  watched,
  read,
  className,
}: {
  titles: unknown[];
  watched: number;
  read: number;
  className: string;
}) {
  const bar = <span className="mx-2.5 text-border max-lg:mx-1">|</span>;
  return (
    <p
      data-tour="mon-totals"
      className={cn(
        "text-[0.9375rem] text-secondary max-lg:text-[11.5px] max-lg:whitespace-nowrap",
        className,
      )}
    >
      <span className="font-bold text-primary">{titles.length}</span>{" "}
      {titles.length === 1 ? "title" : "titles"}
      {bar}
      <span className="font-bold text-primary">{watched}</span> watched
      {bar}
      <span className="font-bold text-primary">{read}</span> read
    </p>
  );
}

/**
 * What you watched and read in a month, day by day: when (the month), what (all,
 * watched or read) and how (sorted, as rows or a grid), then each day's titles
 * under its own heading.
 */
export function MonthlyView() {
  const { library, groups } = useLibrary();
  const { showView } = useView();
  const [layout] = useLayoutChoice("library");
  const { months, undated } = monthlyActivity(library);
  const now = monthKeyOf(new Date());
  // Opens on the newest month with something in it, so the page is never
  // empty at first just because this month has nothing yet.
  const [key, setKey] = useState(months[0]?.key ?? now);
  const month = months.find((m) => m.key === key);
  const [sort, setSort] = useState<MonthSort>("latest");
  // On a desktop Sort is 176px wide (224px on a wide screen). When the tabs,
  // Sort and the switch no longer fit one line, Sort hides its value and keeps
  // only its name, so the switch doesn't drop to the next line.
  const row = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  const hasMonth = Boolean(month);
  useLayoutEffect(() => {
    const bar = row.current;
    if (!bar) return;
    const measure = () => {
      if (window.innerWidth < 1025) return setCompact(false);
      const tabs = bar.firstElementChild as HTMLElement | null;
      const switchWidth =
        bar.querySelector("[data-switch]")?.getBoundingClientRect().width ??
        100;
      const sortWidth = window.innerWidth >= 1400 ? 224 : 176;
      setCompact(
        bar.clientWidth <
          (tabs?.offsetWidth ?? 0) + sortWidth + switchWidth + 24,
      );
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(bar);
    if (bar.firstElementChild) watch.observe(bar.firstElementChild);
    return () => watch.disconnect();
  }, [hasMonth]);
  const [chosen, setKind] = useState<Kind>("all");
  // "Other" only exists in months that have some; elsewhere it falls back to All.
  const kind = chosen === "other" && !month?.other ? "all" : chosen;
  const groupOf = (type: MediaType): Kind => {
    const action = typeInfo(type).action;
    return action === "watch" || action === "read" ? action : "other";
  };
  // Each day's titles, of the chosen kind and in the chosen order; a day with
  // none left is dropped.
  const days = (month?.days ?? [])
    .map((day) => ({
      key: day.key,
      titles: sortMonthTitles(
        day.titles.filter(
          ({ item }) => kind === "all" || groupOf(item.type) === kind,
        ),
        sort,
      ),
    }))
    .filter((day) => day.titles.length);

  return (
    // The width the page gives it: 85% of the screen on a desktop.
    <div className="flex w-full flex-col gap-5 max-lg:gap-3 max-lg:pb-[calc(2.25rem+env(safe-area-inset-bottom))]">
      <header className="flex flex-col gap-1.5 max-lg:sr-only">
        <h1 className="text-[22px] leading-tight font-bold tracking-tight min-[720px]:text-[26px]">
          Monthly
        </h1>
        <p className="text-[0.9375rem] text-secondary">
          What you watched and read, month by month.
        </p>
      </header>

      <MonthlyTour />
      {/* When */}
      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 max-lg:mt-0">
        <div data-tour="mon-month" className="max-w-full">
          <MonthSwitcher
            value={key}
            now={now}
            active={new Set(months.map((m) => m.key))}
            firstYear={Number(
              months.at(-1)?.key.slice(0, 4) ?? now.slice(0, 4),
            )}
            onChange={setKey}
          />
        </div>
        {month && (
          <MonthTotals
            titles={month.titles}
            watched={month.watched}
            read={month.read}
            className="max-lg:hidden"
          />
        )}
      </div>

      {month ? (
        <>
          {/* What, then how */}
          <div
            ref={row}
            className="flex flex-wrap items-center justify-between gap-3 max-lg:gap-x-1.5 lg:flex-nowrap"
          >
            <div
              data-tour="mon-kind"
              className="max-w-full min-w-0 max-lg:basis-full"
            >
              <SegmentedTabs
                fullWidth={false}
                className={cn(
                  "max-w-full lg:min-w-0 lg:overflow-x-auto",
                  SMALL_TABS,
                )}
                aria-label="Show what you watched or read"
                items={[
                  {
                    value: "all",
                    label: "All",
                    // Everything marked that month: watched, read and the rest.
                    count: month.watched + month.read + month.other,
                    icon: <GridIcon />,
                  },
                  {
                    value: "watch",
                    label: "Watched",
                    count: month.watched,
                    icon: <TvIcon />,
                  },
                  {
                    value: "read",
                    label: "Read",
                    count: month.read,
                    icon: <BookIcon />,
                  },
                  // Only in months that have some.
                  ...(month.other > 0
                    ? [
                        {
                          value: "other" as const,
                          label: "Other",
                          count: month.other,
                          icon: <CategoryIcon />,
                        },
                      ]
                    : []),
                ]}
                value={kind}
                onValueChange={setKind}
              />
            </div>
            {/* Below 1024px the totals sit here, on Sort's line. */}
            <MonthTotals
              titles={month.titles}
              watched={month.watched}
              read={month.read}
              className="lg:hidden"
            />
            <div
              data-tour="mon-view"
              className="ml-auto flex items-center gap-3 max-lg:gap-1.5 lg:shrink-0"
            >
              <div
                className={cn(
                  compact
                    ? "min-[1400px]:w-auto lg:w-auto [&_[role=combobox]>span:first-child>span:last-child]:sr-only"
                    : "min-[1400px]:w-56 lg:w-44",
                  SMALL_SELECT,
                )}
              >
                <Select
                  prefix="Sort"
                  leadingIcon={<SortIcon />}
                  aria-label="Sort by"
                  value={sort}
                  onValueChange={(next) => setSort(next as MonthSort)}
                  options={SORTS}
                  marquee={false}
                />
              </div>
              <div
                data-switch
                className={cn("min-[1025px]:[&_button]:size-8", SMALL_TOGGLE)}
              >
                <LayoutToggle />
              </div>
            </div>
          </div>

          {days.length ? (
            <div data-tour="mon-days" className="flex flex-col gap-7">
              {days.map((day) => (
                <section
                  key={day.key}
                  aria-label={day.key}
                  className="flex flex-col gap-3"
                >
                  <DayHeader day={day.key} count={day.titles.length} />
                  {layout === "grid" ? (
                    <TitleGrid
                      titles={day.titles.map(({ item, count }) => {
                        const unit = typeInfo(item.type).unit;
                        const progress = progressLabel(item);
                        const total = item.entries.length;
                        const watched = item.entries.filter(
                          (entry) => entry.watched,
                        ).length;
                        return {
                          item,
                          meta: [
                            typeLabel(item.type),
                            unit ? plural(count, unit, `${unit}s`) : "watched",
                          ].join(" · "),
                          group: groupsOf(item)
                            .map((id) => groups[id])
                            .filter(Boolean),
                          // Where it stands, for the pill and the bar.
                          progress: {
                            label: progress.done ? undefined : progress.text,
                            pct: total ? (watched / total) * 100 : undefined,
                          },
                        };
                      })}
                    />
                  ) : (
                    <ul className="flex flex-col gap-2">
                      {day.titles.map((entry) => (
                        <li key={entry.item.id}>
                          <MonthRow
                            entry={entry}
                            group={groupsOf(entry.item)
                              .map((id) => groups[id])
                              .filter(Boolean)}
                            onOpen={() =>
                              showView({ name: "media", id: entry.item.id })
                            }
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>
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
