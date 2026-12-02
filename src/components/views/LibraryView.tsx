"use client";

import { useState } from "react";
import { LibraryItem } from "@/components/layout/LibraryItem";
import { LibraryPosterCard } from "./LibraryPosterCard";
import { useLibraryLayout } from "./useLibraryLayout";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { GridIcon, ListIcon } from "@/components/ui/icons";
import { IconButton } from "@/components/ui/IconButton";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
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
  type StatusFilter,
} from "@/lib/libraryFilter";
import { typeLabel } from "@/lib/mediaTypes";
import type { MediaType } from "@/types/media";
import { statusOf } from "@/lib/status";

const STATUSES: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "ongoing", label: "Ongoing" },
  { value: "done", label: "Done" },
  { value: "new", label: "Not started" },
];

const SORTS: { value: SortOrder; label: string }[] = [
  { value: "updated", label: "Recently updated" },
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
  const [layout, setLayout] = useLibraryLayout();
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
          <h1 className="text-large-title font-semibold">All library</h1>
          <p className="text-secondary" aria-live="polite">
            {shown.length} of {library.length}{" "}
            {library.length === 1 ? "title" : "titles"}
          </p>
        </div>
        <div role="group" aria-label="Layout" className="flex gap-1">
          {(
            [
              { value: "list", label: "List view", icon: <ListIcon /> },
              { value: "grid", label: "Grid view", icon: <GridIcon /> },
            ] as const
          ).map(({ value, label, icon }) => (
            <IconButton
              key={value}
              label={label}
              aria-pressed={layout === value}
              className="aria-pressed:bg-accent-soft aria-pressed:text-accent"
              onClick={() => setLayout(value)}
            >
              {icon}
            </IconButton>
          ))}
        </div>
      </header>

      <div className="flex flex-col gap-4">
        <SegmentedControl
          // The same soft track as the Sign in / Sign up switch.
          className="bg-hover [&_label]:font-semibold [&_label:has(:checked)]:text-accent"
          name="library-status"
          options={STATUSES}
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
        <ul
          className={
            layout === "grid"
              ? "grid grid-cols-[repeat(auto-fill,minmax(min(100%,9.5rem),1fr))] gap-3"
              : "flex flex-col gap-1"
          }
        >
          {shown.map((item) => {
            const props = {
              posterId: item.id,
              posterUrl: item.posterUrl,
              title: item.title,
              detail: [typeLabel(item.type), item.year]
                .filter(Boolean)
                .join(" · "),
              status: statusOf(item.entries),
              onSelect: () => showView({ name: "media", id: item.id }),
            };
            return (
              <li key={item.id}>
                {layout === "grid" ? (
                  <LibraryPosterCard {...props} />
                ) : (
                  <LibraryItem {...props} active={false} collapsed={false} />
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="py-8 text-center text-secondary">
          No titles match these filters.
        </p>
      )}
    </div>
  );
}
