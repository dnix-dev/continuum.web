"use client";

import { useState } from "react";
import { LayoutToggle } from "@/components/views/LayoutToggle";
import { useLayoutChoice } from "@/components/views/useLibraryLayout";
import { Button } from "@/components/ui/Button";
import { SortIcon } from "@/components/ui/icons";
import { Select } from "@/components/ui/Select";
import { CARD_COLUMNS } from "@/components/ui/cardColumns";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";
import { typeInfo } from "@/lib/mediaTypes";
import { sortResults, type SearchSort } from "@/lib/searchSort";
import { SCOPE_HINTS, type SearchScope } from "@/lib/searchScope";
import { ChapterPrompt } from "./ChapterPrompt";
import { ResultCard, ResultRow } from "./ResultCard";
import { TypeChoices, typesIn } from "./TypeFilter";
import { useRuntimes } from "./useRuntimes";
import { useSeen } from "./useSeen";
import { EVERYTHING, isTicked } from "@/lib/typeFilter";
import type { SearchResult } from "@/types/media";
import type { SearchState } from "./useTitleSearch";

const SORTS: { value: SearchSort; label: string }[] = [
  { value: "best", label: "Best match" },
  { value: "az", label: "A to Z" },
  { value: "za", label: "Z to A" },
  { value: "year-new", label: "Year, newest first" },
  { value: "year-old", label: "Year, oldest first" },
  { value: "rating", label: "Rating, highest first" },
];

export function SearchResults({
  state,
  scope,
  groupId,
  onRetry,
}: {
  state: SearchState;
  scope: SearchScope;
  groupId?: string;
  onRetry: () => void;
}) {
  const { findInLibrary, addItem, addToGroup } = useLibrary();
  const { showView } = useView();
  const [adding, setAdding] = useState<string>();

  // The comic or novel whose chapter total is being asked for.
  const [asking, setAsking] = useState<string>();
  // Running times are asked only for movies that have been on screen.
  const [seen, see] = useSeen();
  const runtimes = useRuntimes(
    state.status === "done"
      ? state.results.filter((result) => seen.has(result.id))
      : [],
  );
  // The kinds ticked. Kept while you retype.
  const [filter, setFilter] = useState(EVERYTHING);
  const [sort, setSort] = useState<SearchSort>("best");
  const [layout] = useLayoutChoice("search");

  const add = async (result: SearchResult, chapters?: number) => {
    setAdding(result.id);
    const id = await addItem(result, chapters);
    setAdding(undefined);
    if (!id) return; // The save error is already on screen.
    if (groupId) addToGroup(groupId, [id]);
    showView({ name: "media", id });
  };

  if (state.status === "idle") {
    return (
      <EmptyState
        title="Add something new"
        description={`Type the name of ${SCOPE_HINTS[scope].kinds}. Add anything else yourself, below.`}
      />
    );
  }
  if (state.status === "short") {
    return (
      <p role="status" className="text-center text-secondary">
        Keep typing, or press Enter to search.
      </p>
    );
  }
  if (state.status === "loading") {
    return (
      <div
        role="status"
        aria-label="Searching"
        className={cn(CARD_COLUMNS, "gap-4 lg:gap-5")}
      >
        {[1, 2, 3, 4].map((row) => (
          <Skeleton key={row} className="h-64 rounded-lg" />
        ))}
      </div>
    );
  }
  if (state.status === "error") {
    return (
      <div role="alert">
        <EmptyState
          title="Search didn't work"
          description="Something went wrong. Check your connection and try again."
          action={<Button onClick={onRetry}>Try again</Button>}
        />
      </div>
    );
  }
  if (state.status === "limited") {
    return (
      <div role="alert">
        <EmptyState
          title="Too many searches"
          description="Wait a minute, then try again."
          action={<Button onClick={onRetry}>Try again</Button>}
        />
      </div>
    );
  }
  if (state.results.length === 0 && state.readingMissing) {
    return (
      <div role="alert">
        <EmptyState
          title="Comics and novels are busy"
          description="Try again in a moment."
          action={<Button onClick={onRetry}>Try again</Button>}
        />
      </div>
    );
  }
  if (state.results.length === 0) {
    return (
      <div role="status">
        <EmptyState
          title="No results"
          description={
            scope === "all"
              ? "Check the spelling or try another title."
              : "Check the spelling, or switch to All."
          }
        />
      </div>
    );
  }
  // With one kind there are no boxes, so nothing is filtered out.
  const shown = sortResults(
    typesIn(state.results).length < 2
      ? state.results
      : state.results.filter((result) => isTicked(filter, result.type)),
    sort,
  );

  const Result = layout === "grid" ? ResultCard : ResultRow;

  return (
    <div className="flex flex-col gap-5">
      {state.readingMissing && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-hover px-4 py-2"
        >
          <p className="text-caption text-secondary">
            Comics and novels are busy, so only TV and movies are shown.
          </p>
          <Button variant="secondary" onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}
      {state.note && (
        <p role="status" className="text-caption text-secondary">
          {state.note === "close"
            ? "No exact match, so close titles are shown. Check the spelling."
            : "Nothing from that year. Showing other years."}
        </p>
      )}
      <TypeChoices
        results={state.results}
        filter={filter}
        onChange={setFilter}
      />
      {/* How the results are ordered and laid out. */}
      <div className="flex items-end justify-between gap-3">
        <div className="w-56 max-w-[60%]">
          <Select
            prefix="Sort"
            size="lg"
            leadingIcon={<SortIcon />}
            aria-label="Sort by"
            value={sort}
            onValueChange={(next) => setSort(next as SearchSort)}
            options={SORTS}
          />
        </div>
        <LayoutToggle name="search" />
      </div>
      {!shown.length && (
        <p role="status" className="text-center text-secondary">
          Nothing ticked here. Tick a type, or All, to see results.
        </p>
      )}
      <ul
        aria-label="Search results"
        className={
          layout === "grid"
            ? cn(CARD_COLUMNS, "gap-4 lg:gap-5")
            : "flex flex-col gap-2"
        }
      >
        {shown.map((result) => (
          <li
            key={result.id}
            ref={see}
            data-id={result.id}
            className="@container"
          >
            <Result
              result={result}
              runtime={runtimes[result.id]}
              added={Boolean(findInLibrary(result))}
              adding={adding === result.id}
              busy={Boolean(adding)}
              onOpen={() => {
                const item = findInLibrary(result);
                if (item) showView({ name: "media", id: item.id });
              }}
              onAdd={() =>
                typeInfo(result.type).unit === "chapter"
                  ? setAsking(result.id)
                  : void add(result)
              }
            >
              {asking === result.id && !findInLibrary(result) ? (
                <ChapterPrompt
                  resultId={result.id}
                  title={result.title}
                  adding={adding === result.id}
                  onAdd={(chapters) => void add(result, chapters)}
                  onCancel={() => setAsking(undefined)}
                />
              ) : undefined}
            </Result>
          </li>
        ))}
      </ul>
    </div>
  );
}
