"use client";

import { useState } from "react";
import { CustomMediaForm } from "@/components/search/CustomMediaForm";
import { SearchBox } from "@/components/search/SearchBox";
import { SearchResults } from "@/components/search/SearchResults";
import { SourceCredits } from "@/components/search/SourceCredits";
import { useTitleSearch } from "@/components/search/useTitleSearch";
import { Button } from "@/components/ui/Button";
import { useLibrary } from "@/context/LibraryProvider";

export function SearchView({ groupId }: { groupId?: string }) {
  const { groups } = useLibrary();
  const [query, setQuery] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [adding, setAdding] = useState(false);
  const state = useTitleSearch(query, attempt);

  if (adding) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-large-title font-semibold">Add your own</h1>
        <CustomMediaForm
          initialTitle={query.trim()}
          groupId={groupId}
          onCancel={() => setAdding(false)}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-large-title font-semibold">Search / Add</h1>
      {groupId && (
        <p className="text-secondary">
          What you add joins the “{groups[groupId]}” group.
        </p>
      )}
      <SearchBox value={query} onChange={setQuery} />
      <SearchResults
        state={state}
        groupId={groupId}
        onRetry={() => setAttempt((value) => value + 1)}
      />
      <div className="flex flex-col items-center gap-2 text-center">
        <p className="text-secondary">Not listed, or missing episodes?</p>
        <Button variant="secondary" onClick={() => setAdding(true)}>
          Add your own
        </Button>
      </div>
      <SourceCredits />
    </div>
  );
}
