"use client";

import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { ResultCard } from "./ResultCard";
import type { SearchState } from "./useDummySearch";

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

  if (state.status === "idle") {
    return (
      <EmptyState
        title="Find something to track"
        description="Type the name of something you watch or read."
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
            onAdd={() => {
              const id = addItem(result);
              if (groupId) addToGroup(groupId, [id]);
              showView({ name: "media", id });
            }}
          />
        </li>
      ))}
    </ul>
  );
}
