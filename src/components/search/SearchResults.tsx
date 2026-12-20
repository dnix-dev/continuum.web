"use client";

import { inGroup } from "@/lib/membership";
import { BoldNames } from "@/components/ui/BoldNames";
import { useState } from "react";
import { LayoutToggle } from "@/components/views/LayoutToggle";
import { useLayoutChoice } from "@/components/views/useLibraryLayout";
import { Button } from "@/components/ui/Button";
import { SearchIcon, SortIcon } from "@/components/ui/icons";
import { Select } from "@/components/ui/Select";
import { MediaCardSkeleton } from "@/components/ui/media-card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { ResultRowSkeleton } from "@/components/search/ResultRowSkeleton";
import { fetchRuntime } from "@/app/app/actions";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { isShortRuntime } from "@/lib/shortFilm";
import { looksFound } from "@/lib/titleMatch";
import { cn } from "@/lib/cn";
import { SMALL_SELECT } from "@/components/views/smallControls";

/** Sort without its value, whatever the width. */
const COMPACT_SORT =
  "w-auto [&_[role=combobox]>span:first-child>span:last-child]:sr-only [&_[role=combobox]>span:first-child]:gap-1";
import { typeInfo } from "@/lib/mediaTypes";
import { moviesInCollections } from "@/lib/collectionCheck";
import { sortResults, type SearchSort } from "@/lib/searchSort";
import { SCOPE_HINTS, type SearchScope } from "@/lib/searchScope";
import { ChapterPrompt } from "./ChapterPrompt";
import { TitleInGroups } from "./TitleInGroups";
import { ResultCard, ResultRow } from "./ResultCard";
import { TypeChoices, typesIn } from "./TypeFilter";
import { useCompactSort } from "./useCompactSort";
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
  joinGroup,
  collectionId,
  term,
  exact = false,
  onRetry,
  onTurnOffExact,
}: {
  /** Exact match is on: only titles named as typed are shown. */
  exact?: boolean;
  /** Switches exact match off, from the "No results" card. */
  onTurnOffExact?: () => void;
  state: SearchState;
  /** What was typed: shared groups holding a title like it are offered when none is found. */
  term: string;
  scope: SearchScope;
  /** The group being added to, once it exists. */
  groupId?: string;
  /** Puts an added title in the group being built; none when not adding to one. */
  joinGroup?: (id: string) => void;
  /** Films added here join this collection instead of the library. */
  collectionId?: string;
  onRetry: () => void;
}) {
  const { findInLibrary, addItem, addMovie, library } = useLibrary();
  const { showView } = useView();
  const { show } = useToast();
  const [adding, setAdding] = useState<string>();

  // A movie already in a collection, waiting on "add it anyway?".
  const [doubling, setDoubling] = useState<SearchResult>();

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
  const {
    chips: chipsRef,
    sort: sortRef,
    compact: compactSort,
  } = useCompactSort([state, filter]);
  const [layout] = useLayoutChoice("search");

  // In a collection, a film already in it is shown as there, not as addable.
  const collection = collectionId
    ? library.find((item) => item.id === collectionId)
    : undefined;
  const inCollection = (result: SearchResult) =>
    Boolean(
      collection?.entries.some(
        (entry) => entry.tmdbId === Number(result.id.split(":")[2]),
      ),
    );

  // A film from search becomes one of the collection's films, not a title.
  const addFilm = async (result: SearchResult) => {
    if (!collectionId) return;
    const title = result.title;
    if (result.type !== "movie") {
      return show({
        variant: "info",
        title: "Only films join a collection",
        description: <BoldNames names={[title]} />,
      });
    }
    const tmdbId = Number(result.id.split(":")[2]);
    const collection = library.find((item) => item.id === collectionId);
    if (collection?.entries.some((entry) => entry.tmdbId === tmdbId)) {
      return show({
        variant: "info",
        title: "Already in the collection",
        description: <BoldNames names={[title]} />,
      });
    }
    setAdding(result.id);
    const runtime = await fetchRuntime(result.id).catch(() => undefined);
    setAdding(undefined);
    addMovie(
      collectionId,
      title,
      result.year ? String(result.year) : undefined,
      {
        tmdbId,
        runtime,
        isShort: isShortRuntime(runtime),
      },
    );
    show({
      variant: "success",
      title: "Added to collection",
      description: <BoldNames names={[title]} />,
    });
    showView({ name: "media", id: collectionId });
  };

  // A movie a collection already holds is said before it is added, or added
  // again: the group's collections when adding to a group, else any of yours.
  // Inside a collection the button itself says what is already there.
  const holders = collectionId
    ? []
    : library.filter(
        (item) =>
          item.type === "collection" && (!groupId || inGroup(item, groupId)),
      );
  const alreadyHeld = (result: SearchResult) => {
    if (result.type !== "movie" || !holders.length) return undefined;
    const movie = { ...result, sourceId: result.id, entries: [] };
    const names = moviesInCollections([...holders, movie]).get(result.id);
    return names?.join(", ");
  };

  // A title already in the library, put in the group being built.
  const isInGroup = (result: SearchResult) => {
    const item = findInLibrary(result);
    return Boolean(item && groupId && inGroup(item, groupId));
  };
  const addExisting = (id: string, title: string) => {
    joinGroup?.(id);
    show({
      variant: "success",
      title: "Added to group",
      description: <BoldNames names={[title]} />,
    });
  };

  const add = async (
    result: SearchResult,
    chapters?: number,
    read?: number,
  ) => {
    if (collectionId) return addFilm(result);
    setAdding(result.id);
    const id = await addItem(result, chapters, read);
    setAdding(undefined);
    if (!id) return; // The save error is already on screen.
    if (joinGroup) {
      joinGroup(id);
      // Adding to a group is often several in a row, so the page stays put.
      show({
        variant: "success",
        title: "Added to group",
        description: <BoldNames names={[result.title]} />,
      });
      return;
    }
    // The page stays put: the result now says "Open in library" when you want it.
    show({
      variant: "success",
      title: "Added to library",
      description: <BoldNames names={[result.title]} />,
      action: {
        label: "Open",
        onSelect: () => showView({ name: "media", id }),
      },
    });
  };

  const proceed = (result: SearchResult) => {
    const have = joinGroup && findInLibrary(result);
    if (have) return addExisting(have.id, result.title);
    if (typeInfo(result.type).unit === "chapter") {
      setAsking(result.id);
    } else {
      void add(result);
    }
  };

  if (state.status === "idle") {
    // A collection holds films only, so the copy says so.
    return collectionId ? (
      <EmptyState
        title="Add something new"
        description="Type the name of a movie or film."
      />
    ) : (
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
        className={
          layout === "grid"
            ? "grid grid-cols-[repeat(auto-fill,minmax(168px,1fr))] items-start gap-x-[18px] gap-y-[26px]"
            : "flex flex-col gap-3"
        }
      >
        {[1, 2, 3, 4].map((row) =>
          layout === "grid" ? (
            <MediaCardSkeleton key={row} />
          ) : (
            <ResultRowSkeleton key={row} />
          ),
        )}
      </div>
    );
  }
  if (state.status === "error") {
    return (
      <>
        <div role="alert">
          <EmptyState
            title="Search didn't work"
            description="Something went wrong. Check your connection and try again."
            action={<Button onClick={onRetry}>Try again</Button>}
          />
        </div>
        {!collectionId && <TitleInGroups term={term} exact={exact} toggle />}
      </>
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
      <>
        <div role="status">
          <EmptyState
            icon={<SearchIcon />}
            title="No results"
            description={
              exact
                ? "Exact match is on, so only a title named exactly like this shows."
                : // A collection has no switch to All, so only the spelling is left.
                  scope === "all" || collectionId
                  ? "Check the spelling or try another title."
                  : "Check the spelling, or switch to All."
            }
            action={
              exact && onTurnOffExact ? (
                <Button variant="soft" onClick={onTurnOffExact}>
                  Turn off exact match
                </Button>
              ) : undefined
            }
          />
        </div>
        {/* Not in the sources, but a shared group may hold one like it. */}
        {!collectionId && <TitleInGroups term={term} exact={exact} toggle />}
      </>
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

  // The sources return near misses too; none like what was typed means a title
  // they don't have, which a shared group may hold.
  const nothingClose =
    !collectionId &&
    !state.results.some((result) => looksFound(term, result.title));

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
      {/* The kinds to show on the left; how the results are ordered and laid
          out on the right, on the same line. */}
      <div className="flex items-center gap-3">
        <div ref={chipsRef} className="min-w-0 flex-1">
          <TypeChoices
            results={state.results}
            filter={filter}
            onChange={setFilter}
          />
        </div>
        <div
          ref={sortRef}
          className={cn(
            "w-56 max-lg:w-auto",
            SMALL_SELECT,
            // Out of room beside the chips: only "Sort", at any width.
            compactSort && COMPACT_SORT,
            // As tall as the list / grid switch beside it (32px).
            "max-lg:[&_[role=combobox]]:!h-8",
            "shrink-0",
          )}
        >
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
            ? "grid grid-cols-[repeat(auto-fill,minmax(168px,1fr))] items-start gap-x-[18px] gap-y-[26px]"
            : "flex flex-col gap-2"
        }
      >
        {shown.map((result) => (
          <li
            key={result.id}
            ref={see}
            data-id={result.id}
            // The card with its sheet open rises over its neighbours, so its ring
            // is not cut by them.
            className={cn(
              "@container",
              asking === result.id && !findInLibrary(result)
                ? "relative z-10"
                : // On a phone, the list's other rows dim while a sheet floats
                  // over them, and are not pressable.
                  asking &&
                    layout === "list" &&
                    "max-[719.98px]:pointer-events-none max-[719.98px]:opacity-40",
            )}
          >
            <Result
              result={result}
              runtime={runtimes[result.id]}
              alsoIn={alreadyHeld(result)}
              added={
                collectionId
                  ? inCollection(result)
                  : joinGroup
                    ? isInGroup(result)
                    : Boolean(findInLibrary(result))
              }
              adding={adding === result.id}
              busy={Boolean(adding)}
              addLabel={
                collectionId
                  ? "Add to collection"
                  : joinGroup
                    ? findInLibrary(result)
                      ? "Add to group"
                      : "Library and group"
                    : undefined
              }
              addTip={
                joinGroup && !collectionId && !findInLibrary(result)
                  ? "Add this new title to your library and to this group"
                  : undefined
              }
              addedLabel={
                collectionId
                  ? "Already added"
                  : joinGroup
                    ? "In this group"
                    : undefined
              }
              // In a collection there's no library title to open; in a group
              // being built, a title you have is added to it instead.
              onOpen={
                collectionId || joinGroup
                  ? undefined
                  : () => {
                      const item = findInLibrary(result);
                      if (item) showView({ name: "media", id: item.id });
                    }
              }
              onAdd={() => {
                // A film a collection already holds is asked about first.
                if (alreadyHeld(result)) return setDoubling(result);
                proceed(result);
              }}
            >
              {asking === result.id && !findInLibrary(result) ? (
                <ChapterPrompt
                  resultId={result.id}
                  title={result.title}
                  adding={adding === result.id}
                  onAdd={(chapters, read) => void add(result, chapters, read)}
                  onCancel={() => setAsking(undefined)}
                  row={layout === "list"}
                  addLabel={
                    joinGroup && !collectionId ? "Library and group" : undefined
                  }
                />
              ) : undefined}
            </Result>
          </li>
        ))}
      </ul>
      {nothingClose && <TitleInGroups term={term} exact={exact} />}
      {doubling && (
        <ConfirmDialog
          title="Already in a collection"
          message={
            <>
              <BoldNames names={[doubling.title]} />
              {doubling.year ? ` (${doubling.year})` : ""} is already in{" "}
              <b className="font-semibold text-accent">
                {alreadyHeld(doubling)}
              </b>
              . Add it{" "}
              {joinGroup && findInLibrary(doubling)
                ? "to this group"
                : "as a separate title"}{" "}
              anyway?
            </>
          }
          confirmLabel="Add anyway"
          destructive={false}
          onConfirm={() => {
            setDoubling(undefined);
            proceed(doubling);
          }}
          onCancel={() => setDoubling(undefined)}
        />
      )}
    </div>
  );
}
