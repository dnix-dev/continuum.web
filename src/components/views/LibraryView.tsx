"use client";

import { useState } from "react";
import { LayoutToggle } from "./LayoutToggle";
import { StatusSwitch } from "./StatusSwitch";
import { TitleGrid } from "./TitleGrid";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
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
            label="Type"
            value={filter.type}
            onChange={(e) =>
              setFilter({
                ...filter,
                type: e.target.value as LibraryFilter["type"],
              })
            }
            options={[
              { value: "all", label: "All types" },
              ...typesIn(library),
            ]}
          />
          <Select
            label="Year"
            value={filter.year}
            onChange={(e) => setFilter({ ...filter, year: e.target.value })}
            options={[
              { value: "all", label: "All years" },
              ...yearsIn(library).map((year) => ({ value: year, label: year })),
            ]}
          />
          <Select
            label="Sort by"
            value={filter.sort}
            onChange={(e) =>
              setFilter({ ...filter, sort: e.target.value as SortOrder })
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
