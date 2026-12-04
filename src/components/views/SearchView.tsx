"use client";

import { useEffect, useRef, useState } from "react";
import { CustomMediaForm } from "@/components/search/CustomMediaForm";
import { SearchBox } from "@/components/search/SearchBox";
import { SearchResults } from "@/components/search/SearchResults";
import { SourceCredits } from "@/components/search/SourceCredits";
import { useSearchScope } from "@/components/search/useSearchScope";
import {
  useTitleSearch,
  type SearchState,
} from "@/components/search/useTitleSearch";
import { Button } from "@/components/ui/Button";
import { BookIcon, GridIcon, TvIcon } from "@/components/ui/icons";
import { CollectionFilmForm } from "@/components/media/CollectionFilmForm";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { SCOPE_HINTS, SEARCH_SCOPES } from "@/lib/searchScope";

/** A collection holds films only: the results keep just those. */
const filmsOnly = (state: SearchState): SearchState =>
  state.status === "done"
    ? {
        ...state,
        results: state.results.filter((result) => result.type === "movie"),
      }
    : state;

const SCOPE_ICONS = {
  all: <GridIcon />,
  watch: <TvIcon />,
  read: <BookIcon />,
};

export function SearchView({
  groupId,
  collectionId,
  initialQuery = "",
}: {
  groupId?: string;
  /** Films added here join this collection, which holds watching only. */
  collectionId?: string;
  initialQuery?: string;
}) {
  const { groups, library } = useLibrary();
  const collectionName = collectionId
    ? library.find((item) => item.id === collectionId)?.title
    : undefined;
  const [query, setQuery] = useState(initialQuery);
  const [attempt, setAttempt] = useState(0);
  const [adding, setAdding] = useState(false);
  // Words carried here from the library search count as entered.
  const [entered, setEntered] = useState(initialQuery);
  const [chosenScope, setScope] = useSearchScope();
  // A collection is for watching only, so the search is held to that.
  const scope = collectionId ? "watch" : chosenScope;
  const state = useTitleSearch(query, attempt, entered, scope);
  const { view } = useView();
  const searchBox = useRef<HTMLInputElement>(null);

  // Ready to type on arrival, and again each time ＋ is chosen.
  useEffect(() => searchBox.current?.focus(), [view]);

  if (adding && collectionId) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <h1 className="text-large-title font-semibold">Add your own</h1>
        <CollectionFilmForm
          collectionId={collectionId}
          initialTitle={query.trim()}
          onCancel={() => setAdding(false)}
        />
      </div>
    );
  }

  if (adding) {
    // A form reads better narrow, unlike the results.
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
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
      <h1 className="text-large-title font-semibold">Add</h1>
      {groupId && (
        <p className="text-secondary">
          What you add joins the “{groups[groupId]}” group.
        </p>
      )}
      {collectionId && (
        <p className="text-secondary">
          What you add joins the “
          <span className="font-semibold text-accent-hover">
            {collectionName}
          </span>
          ” collection. A collection holds films only, so TV series and anime
          can&apos;t be added here.
        </p>
      )}
      {/* Chosen before typing; beside the box from 640px. */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <SearchBox
            ref={searchBox}
            value={query}
            onChange={setQuery}
            onEnter={() => setEntered(query)}
            placeholder={
              collectionId ? "Find movie or film" : SCOPE_HINTS[scope].box
            }
          />
        </div>
        {!collectionId && (
          <div className="sm:w-80 sm:shrink-0">
            <SegmentedTabs
              aria-label="Search in"
              items={SEARCH_SCOPES.map((one) => ({
                ...one,
                icon: SCOPE_ICONS[one.value],
              }))}
              value={scope}
              onValueChange={setScope}
            />
          </div>
        )}
      </div>
      <SearchResults
        // A collection holds films only, so TV and reading are left out.
        state={collectionId ? filmsOnly(state) : state}
        scope={scope}
        groupId={groupId}
        collectionId={collectionId}
        onRetry={() => setAttempt((value) => value + 1)}
      />
      <div className="flex flex-col items-center gap-2 text-center">
        <p className="text-secondary">
          {collectionId ? "Not listed?" : "Not listed, or missing episodes?"}
        </p>
        <Button variant="secondary" onClick={() => setAdding(true)}>
          Add your own
        </Button>
      </div>
      <SourceCredits />
    </div>
  );
}
