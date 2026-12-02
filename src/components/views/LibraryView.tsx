"use client";

import { useState } from "react";
import { LayoutToggle } from "./LayoutToggle";
import { StatusSwitch } from "./StatusSwitch";
import { TitleGrid } from "./TitleGrid";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { CalendarIcon, FilterIcon, SortIcon } from "@/components/ui/icons";
import { Select } from "@/components/ui/Select";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import {
  filterLibrary,
  NO_FILTER,
  typesIn,
  yearsIn,
  type LibraryFilter,
  type SortOrder,
} from "@/lib/libraryFilter";
import { typeLabel } from "@/lib/mediaTypes";
import type { MediaType } from "@/types/media";

const SORTS: { value: SortOrder; label: string }[] = [
  { value: "updated", label: "Recently updated" },
  { value: "added", label: "Recently added" },
  { value: "az", label: "A to Z" },
  { value: "za", label: "Z to A" },
  { value: "year-new", label: "Year, newest first" },
  { value: "year-old", label: "Year, oldest first" },
];

/** Every title you have, narrowed by how far along it is, its type and its year. */
export function LibraryView({ type }: { type?: MediaType }) {
  const { library } = useLibrary();
  const { showView } = useView();
  const [filter, setFilter] = useState<LibraryFilter>({
    ...NO_FILTER,
    type: type ?? "all",
  });
  const shown = filterLibrary(library, filter);
  // Sorting alone isn't a filter, so it doesn't offer "Clear filters".
  const filtered =
    filter.status !== "all" || filter.type !== "all" || filter.year !== "all";

  if (!library.length) {
    return (
      <EmptyState
        title="Your library is empty"
        description="Add what you are watching or reading and it will be listed here."
        action={
          <Button onClick={() => showView({ name: "search" })}>
            Add a title
          </Button>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-large-title font-semibold">All Library</h1>
          <p className="text-secondary" aria-live="polite">
            {shown.length} of {library.length}{" "}
            {library.length === 1 ? "title" : "titles"}
          </p>
        </div>
        <LayoutToggle />
      </header>

      <div className="flex flex-col gap-4">
        <StatusSwitch
          name="library-status"
          value={filter.status}
          onChange={(status) => setFilter({ ...filter, status })}
        />
        <div className="grid gap-3 sm:grid-cols-3">
          <Select
            prefix="Type"
            leadingIcon={<FilterIcon />}
            aria-label="Type"
            value={filter.type}
            onValueChange={(next) =>
              setFilter({
                ...filter,
                type: next as LibraryFilter["type"],
              })
            }
            options={[
              { value: "all", label: "All", count: library.length },
              ...typesIn(library).map((type) => ({
                ...type,
                count: library.filter((item) => item.type === type.value)
                  .length,
              })),
            ]}
          />
          <Select
            prefix="Year"
            leadingIcon={<CalendarIcon />}
            aria-label="Year"
            value={filter.year}
            onValueChange={(next) => setFilter({ ...filter, year: next })}
            options={[
              { value: "all", label: "All", count: library.length },
              ...yearsIn(library).map((year) => ({
                value: year,
                label: year,
                count: library.filter((item) => String(item.year) === year)
                  .length,
              })),
            ]}
          />
          <Select
            prefix="Sort"
            leadingIcon={<SortIcon />}
            aria-label="Sort by"
            value={filter.sort}
            onValueChange={(next) =>
              setFilter({ ...filter, sort: next as SortOrder })
            }
            options={SORTS}
          />
        </div>
        {filtered && (
          <Button
            variant="soft"
            className="self-start"
            onClick={() => setFilter({ ...NO_FILTER, sort: filter.sort })}
          >
            Clear filters
          </Button>
        )}
      </div>

      {shown.length ? (
        <TitleGrid
          titles={shown.map((item) => ({
            item,
            detail: [typeLabel(item.type), item.year]
              .filter(Boolean)
              .join(" · "),
          }))}
        />
      ) : (
        <p className="py-8 text-center text-secondary">
          No titles match these filters.
        </p>
      )}
    </div>
  );
}
