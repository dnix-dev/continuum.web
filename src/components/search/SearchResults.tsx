"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { ResultCard } from "./ResultCard";
import type { SearchResult } from "@/types/media";
import type { SearchState } from "./useTitleSearch";

export function SearchResults({
  state,
  groupId,
  onRetry,
}: {
  state: SearchState;
  groupId?: string;
  onRetry: () => void;
}) {
  const { findInLibrary, addItem, addToGroup } = useLibrary();
  const { showView } = useView();
  const [adding, setAdding] = useState<string>();

  const add = async (result: SearchResult) => {
    setAdding(result.id);
    const id = await addItem(result);
    setAdding(undefined);
    if (!id) return; // The save error is already on screen.
    if (groupId) addToGroup(groupId, [id]);
    showView({ name: "media", id });
  };

  if (state.status === "idle") {
    return (
      <EmptyState
        title="Add something new"
        description="Type the name of a TV series, movie or anime. Add manga, manhwa, novels and anything else yourself, below."
      />
    );
  }
  if (state.status === "loading") {
    return (
      <div role="status" aria-label="Searching" className="flex flex-col gap-3">
        {[1, 2, 3].map((row) => (
          <Skeleton key={row} className="h-24 rounded-lg" />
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
          description="Check the spelling or try another title."
        />
      </div>
    );
  }
  return (
    <ul aria-label="Search results" className="flex flex-col gap-3">
      {state.results.map((result) => (
        <li key={result.id}>
          <ResultCard
            result={result}
            added={Boolean(findInLibrary(result))}
            adding={adding === result.id}
            busy={Boolean(adding)}
            onAdd={() => void add(result)}
          />
        </li>
      ))}
    </ul>
  );
}
