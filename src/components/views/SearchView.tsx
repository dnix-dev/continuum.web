"use client";

import { NewGroupCard } from "@/components/group/NewGroup";
import { cn } from "@/lib/cn";
import { isReturning } from "@/lib/sharedReturn";
import { useEffect, useRef, useState } from "react";
import { CustomMediaForm } from "@/components/search/CustomMediaForm";
import { AddTour } from "@/components/tour/AddTour";
import { SearchBox } from "@/components/search/SearchBox";
import { SearchResults } from "@/components/search/SearchResults";
import { SharedGroupSearch } from "@/components/search/SharedGroupSearch";
import { SourceCredits } from "@/components/search/SourceCredits";
import { useExactMatch } from "@/components/search/useExactMatch";
import { useSearchScope } from "@/components/search/useSearchScope";
import {
  useTitleSearch,
  type SearchState,
} from "@/components/search/useTitleSearch";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import {
  BookIcon,
  ChevronLeftIcon,
  GridIcon,
  LayersIcon,
  TvIcon,
} from "@/components/ui/icons";
import { CollectionFilmForm } from "@/components/media/CollectionFilmForm";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import { SMALL_TABS } from "./smallControls";
import { groupPill } from "@/components/group/groupPill";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import {
  SCOPE_HINTS,
  SEARCH_SCOPES,
  SEARCH_TABS,
  titleScopeOf,
} from "@/lib/searchScope";
import { Marquee } from "@/components/ui/Marquee";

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
  group: <LayersIcon />,
};

export function SearchView({
  groupId,
  newGroup,
  collectionId,
  initialQuery = "",
}: {
  groupId?: string;
  /** A group of this name is made when the first title is added. */
  newGroup?: string;
  /** Films added here join this collection, which holds watching only. */
  collectionId?: string;
  initialQuery?: string;
}) {
  const { groups, library, createGroup, addToGroup } = useLibrary();
  const collectionName = collectionId
    ? library.find((item) => item.id === collectionId)?.title
    : undefined;
  const [query, setQuery] = useState(initialQuery);
  const [attempt, setAttempt] = useState(0);
  const [adding, setAdding] = useState(false);
  // Words carried here from the library search count as entered.
  const [entered, setEntered] = useState(initialQuery);
  const [chosenTab, setTab] = useSearchScope();
  const [exact, setExact] = useExactMatch();
  // A collection is for watching only, so the search is held to that. A group
  // is being added to, so shared groups (which would make a new one) are not offered.
  const tab = collectionId
    ? "watch"
    : (groupId || newGroup) && chosenTab === "group"
      ? "all"
      : chosenTab;
  const scope = titleScopeOf(tab);
  const state = useTitleSearch(
    query,
    attempt,
    entered,
    scope,
    tab !== "group",
    exact,
  );
  const { view, showView, replaceView } = useView();
  // The words are kept in the address, so Back from a title returns to the same
  // search. `synced` is the words the address holds, so that writing them there
  // is not mistaken for words arriving from elsewhere (and the reverse).
  const synced = useRef(initialQuery.trim());
  useEffect(() => {
    const incoming = view.name === "search" ? (view.query ?? "") : "";
    if (incoming === synced.current) return;
    synced.current = incoming;
    setQuery(incoming);
    setEntered(incoming);
  }, [view]);
  useEffect(() => {
    const words = query.trim();
    if (words === synced.current) return;
    synced.current = words;
    replaceView({
      name: "search",
      groupId,
      newGroup,
      collectionId,
      query: words || undefined,
    });
    // Only typing writes the address; the others are read when it changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);
  const searchBox = useRef<HTMLInputElement>(null);

  // Titles added here join a group. For a new one it is made with the first
  // title (a group needs one), and the page then carries on as that group's.
  const made = useRef<string | undefined>(undefined);
  const joinGroup =
    groupId || newGroup
      ? (id: string) => {
          const target = groupId ?? made.current;
          if (target) return addToGroup(target, [id]);
          made.current = createGroup(newGroup ?? "", [id]);
          replaceView({
            name: "search",
            groupId: made.current,
            collectionId,
            query: query.trim() || undefined,
          });
        }
      : undefined;

  // Ready to type on arrival, and again each time ＋ is chosen. Not on a phone
  // or tablet, where that would open the keyboard before it is wanted. And not
  // on coming back from a shared group, which was opened to look, not to type.
  const comingBack = useRef(isReturning());
  const arrivedAs = useRef(view);
  useEffect(() => {
    if (comingBack.current && view === arrivedAs.current) return;
    if (window.matchMedia("(max-width: 1023px), (pointer: coarse)").matches) {
      return;
    }
    searchBox.current?.focus();
  }, [view]);

  if (adding && collectionId) {
    return (
      <div className="flex w-full flex-col gap-6 max-lg:pb-[calc(2.25rem+env(safe-area-inset-bottom))]">
        <AddOwnHeader />
        <CollectionFilmForm
          collectionId={collectionId}
          initialTitle={query.trim()}
          onCancel={() => setAdding(false)}
        />
      </div>
    );
  }

  if (adding) {
    // The same width as the Add page, so the form does not jump narrower.
    return (
      <div className="flex w-full flex-col gap-6 max-lg:pb-[calc(2.25rem+env(safe-area-inset-bottom))]">
        <AddOwnHeader />
        <CustomMediaForm
          initialTitle={query.trim()}
          joinGroup={joinGroup}
          onCancel={() => setAdding(false)}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-lg:pb-[calc(2.25rem+env(safe-area-inset-bottom))]">
      {/* Below 1024px the top bar names the page; only the pill shows here. */}
      <div
        className={cn(
          "flex items-center justify-between gap-3",
          !groupId && !newGroup && "max-lg:sr-only",
        )}
      >
        <h1 className="text-[22px] leading-tight font-semibold max-lg:sr-only min-[720px]:text-[26px]">
          Add
        </h1>
        {groupId && (
          <button
            type="button"
            aria-label={`Back to ${groups[groupId]}`}
            title={groups[groupId]}
            onClick={() => showView({ name: "group", id: groupId })}
            className={groupPill}
          >
            <ChevronLeftIcon />
            <span className="max-w-[180px] min-w-0">
              <Marquee>{groups[groupId]}</Marquee>
            </span>
          </button>
        )}
      </div>
      {newGroup && !groupId && (
        <p className="text-secondary">
          The “
          <span className="font-semibold text-accent-hover">{newGroup}</span>”
          group is created automatically with the first title you add.
        </p>
      )}
      {groupId && (
        <p className="text-secondary">
          What you add joins the “
          <span className="font-semibold text-accent-hover">
            {groups[groupId]}
          </span>
          ” group.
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
      <AddTour />
      {/* Chosen before typing; beside the box from 640px. */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div data-tour="add-search" className="min-w-0 flex-1">
          <SearchBox
            ref={searchBox}
            value={query}
            onChange={setQuery}
            onEnter={() => setEntered(query)}
            placeholder={
              collectionId
                ? "Find movie or film"
                : tab === "group"
                  ? "Find a shared group by name"
                  : SCOPE_HINTS[scope].box
            }
          />
        </div>
        {!collectionId && (
          // Narrower up to 1127px, so the search box beside it is the wider one.
          <div
            data-tour="add-scope"
            className="min-[1128px]:w-96 sm:w-64 sm:shrink-0"
          >
            <SegmentedTabs
              aria-label="Search in"
              items={(groupId || newGroup ? SEARCH_SCOPES : SEARCH_TABS).map(
                (one) => ({
                  ...one,
                  icon: SCOPE_ICONS[one.value],
                }),
              )}
              value={tab}
              onValueChange={setTab}
              // Only the chosen tab shows its word; the others are their icon.
              className={cn(
                SMALL_TABS,
                // Mostly icons here, so they and the one word are larger than
                // elsewhere.
                "max-lg:[&_svg]:size-[18px] max-lg:[&>button>span:last-child]:text-[15px]",
                "[&>button[aria-selected=false]>span:last-child]:sr-only",
                // Shares by content, and the chosen tab never gives up room, so
                // its word is whole.
                "[&>button]:!flex-auto [&>button[aria-selected=true]]:!shrink-0",
                "[&>button[aria-selected=true]>span:last-child]:overflow-visible",
              )}
            />
          </div>
        )}
      </div>
      <div className="-mt-2 flex items-center gap-3">
        <Switch
          id="exact-match"
          aria-labelledby="exact-match-label"
          aria-describedby="exact-match-hint"
          checked={exact}
          onCheckedChange={setExact}
        />
        <div className="min-w-0">
          <span
            id="exact-match-label"
            className="text-[14px] leading-tight font-semibold"
          >
            Exact match
          </span>
          <p
            id="exact-match-hint"
            className="text-[12.5px] leading-snug text-muted"
          >
            Only a title named exactly as you type it. No spelling help or near
            matches.
          </p>
        </div>
      </div>
      {tab === "group" && !query.trim() && <NewGroupCard />}
      {tab === "group" ? (
        <SharedGroupSearch
          exact={exact}
          term={query}
          entered={entered}
          onClear={() => {
            setQuery("");
            setEntered("");
            // Not on a phone: focusing the box would pop the keyboard up.
            if (!window.matchMedia("(pointer: coarse)").matches)
              searchBox.current?.focus();
          }}
          onAddTitle={() => setTab(SEARCH_TABS[0].value)}
        />
      ) : (
        <>
          <SearchResults
            // A collection holds films only, so TV and reading are left out.
            state={collectionId ? filmsOnly(state) : state}
            scope={scope}
            groupId={groupId}
            joinGroup={joinGroup}
            collectionId={collectionId}
            term={query}
            exact={exact}
            onTurnOffExact={() => setExact(false)}
            onRetry={() => setAttempt((value) => value + 1)}
          />
          <div
            data-tour="add-own"
            className="flex flex-col items-center gap-2 text-center"
          >
            <p className="text-secondary">Not listed?</p>
            <Button variant="secondary" onClick={() => setAdding(true)}>
              Add your own
            </Button>
          </div>
          <SourceCredits />
        </>
      )}
    </div>
  );
}

/** The heading of the manual-add page, with a line on what it is for. */
function AddOwnHeader() {
  return (
    <header className="-mb-2">
      <h1 className="text-[22px] font-bold tracking-[-0.02em] min-[720px]:text-[26px]">
        Add your own
      </h1>
      <p className="mt-1.5 text-[13.5px] text-muted min-[720px]:text-[14.5px]">
        Can’t find it in search? Add it yourself and track it like anything
        else.
      </p>
    </header>
  );
}
