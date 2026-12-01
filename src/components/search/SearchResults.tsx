"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { CARD_COLUMNS } from "@/components/ui/cardColumns";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";
import { typeInfo } from "@/lib/mediaTypes";
import { SCOPE_HINTS, type SearchScope } from "@/lib/searchScope";
import { ChapterPrompt } from "./ChapterPrompt";
import { ResultCard } from "./ResultCard";
import { TypeChoices, typesIn } from "./TypeFilter";
import { useRuntimes } from "./useRuntimes";
import { EVERYTHING, isTicked } from "@/lib/typeFilter";
import type { SearchResult } from "@/types/media";
import type { SearchState } from "./useTitleSearch";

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
  const runtimes = useRuntimes(state.status === "done" ? state.results : []);
  // The kinds ticked. Kept while you retype.
  const [filter, setFilter] = useState(EVERYTHING);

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
  const shown =
    typesIn(state.results).length < 2
      ? state.results
      : state.results.filter((result) => isTicked(filter, result.type));

  return (
    <div className="flex flex-col gap-5">
      <TypeChoices
        results={state.results}
        filter={filter}
        onChange={setFilter}
      />
      {!shown.length && (
        <p role="status" className="text-center text-secondary">
          Nothing ticked here. Tick a type, or All, to see results.
        </p>
      )}
      <ul
        aria-label="Search results"
        className={cn(CARD_COLUMNS, "gap-4 lg:gap-5")}
      >
        {shown.map((result) => (
          <li key={result.id} className="@container">
            <ResultCard
              result={result}
              runtime={runtimes[result.id]}
              added={Boolean(findInLibrary(result))}
              adding={adding === result.id}
              busy={Boolean(adding)}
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
            </ResultCard>
          </li>
        ))}
      </ul>
    </div>
  );
}
