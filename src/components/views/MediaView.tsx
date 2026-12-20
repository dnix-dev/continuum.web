"use client";

import { useEffect, useState } from "react";
import {
  CollectionCheckButton,
  CollectionCheckResults,
  useCollectionCheck,
} from "@/components/media/CollectionCheck";
import { ContinueFrom } from "@/components/media/ContinueFrom";
import {
  canCheckEpisodes,
  EpisodeCheckButton,
  EpisodeCheckResults,
  useEpisodeCheck,
} from "@/components/media/EpisodeCheck";
import { EntryEditingContext } from "@/components/media/EntryEditing";
import { GroupSuggestion } from "@/components/media/GroupSuggestion";
import { MediaSkeleton } from "@/components/media/MediaSkeleton";
import { NotesCard } from "@/components/media/NotesCard";
import { NotesStrip } from "@/components/media/NotesStrip";
import { NotesTabs } from "@/components/media/NotesTabs";
import { DeletedChapters } from "@/components/media/DeletedChapters";
import { HiddenChapters } from "@/components/media/HiddenChapters";
import { useHiddenChapters } from "@/components/media/useHiddenChapters";
import { ItemActions } from "@/components/media/ItemActions";
import { MarkingBar } from "@/components/media/MarkingBar";
import { useConfirmedMark } from "@/components/media/useConfirmedMark";
import { useMarking } from "@/components/media/useMarking";
import { EntryList } from "@/components/media/EntryList";
import { SeasonList } from "@/components/media/SeasonList";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { Locked } from "@/components/ui/Locked";
import { useRangePick } from "@/hooks/useRangePick";
import { useLibrary } from "@/context/LibraryProvider";
import { listHeading, rowTitle } from "@/lib/entries";
import { BoldNames } from "@/components/ui/BoldNames";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { entryNoun } from "@/lib/customMedia";
import { skipSummary } from "@/lib/skipSummary";
import { isFinished } from "@/lib/status";
import { getContinueFrom } from "@/lib/getContinueFrom";
import { fillNote } from "@/lib/noteTemplate";
import { typeInfo } from "@/lib/mediaTypes";
import { TitleTour } from "@/components/tour/TitleTour";
import type { TitleKind } from "@/components/tour/startTour";
import { suggestGroup, type Suggestion } from "@/lib/group";
import { useView } from "@/context/ViewProvider";
import type { Entry, MediaItem, FilmDetails } from "@/types/media";

// Fake delay so the skeleton can be designed.
const LOAD_MS = 400;

export function MediaView({ id }: { id: string }) {
  const {
    library,
    groups,
    createGroup,
    addToGroup,
    dismissedSuggestions,
    dismissSuggestion,
  } = useLibrary();
  const [loading, setLoading] = useState(true);
  const [kept, setKept] = useState<Suggestion>();
  const [leaving, setLeaving] = useState(false);
  const { show } = useToast();
  const { showView } = useView();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), LOAD_MS);
    return () => clearTimeout(timer);
  }, []);

  const item = library.find((entry) => entry.id === id);
  if (!item) return null;
  if (loading) return <MediaSkeleton />;

  const live = dismissedSuggestions.has(item.id)
    ? undefined
    : suggestGroup(library, groups, item);
  // Answering the offer removes it from the library's view at once; the copy
  // kept here lets the banner collapse before it goes.
  const suggestion = live ?? kept;

  const finish = (after: () => void) => {
    if (!live) return;
    setKept(live);
    setLeaving(true);
    after();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(
      () => {
        setKept(undefined);
        setLeaving(false);
        // The banner was where focus would have been; the page's title is next.
        const heading = document.querySelector<HTMLElement>("#content h1");
        heading?.setAttribute("tabindex", "-1");
        heading?.focus({ preventScroll: true });
      },
      reduced ? 0 : 160,
    );
  };

  return (
    <div className="flex flex-col gap-6">
      {suggestion && (
        <GroupSuggestion
          item={item}
          suggestion={suggestion}
          leaving={leaving}
          onAccept={() =>
            finish(() => {
              if (suggestion.kind === "group") {
                addToGroup(suggestion.id, [item.id]);
                show({
                  variant: "success",
                  title: `Added to “${suggestion.name}”`,
                  action: {
                    label: "View group",
                    onSelect: () =>
                      showView({ name: "group", id: suggestion.id }),
                  },
                });
              } else {
                const groupId = createGroup(item.title, [
                  item.id,
                  suggestion.item.id,
                ]);
                show({
                  variant: "success",
                  title: `Grouped with “${suggestion.item.title}”`,
                  action: {
                    label: "View group",
                    onSelect: () => showView({ name: "group", id: groupId }),
                  },
                });
              }
            })
          }
          onDismiss={() =>
            finish(() => {
              dismissSuggestion(item.id);
              // Turning it down covers the other title too.
              if (suggestion.kind === "item") {
                dismissSuggestion(suggestion.item.id);
              }
            })
          }
        />
      )}
      <MediaDetails item={item} />
    </div>
  );
}

function MediaDetails({ item }: { item: MediaItem }) {
  const marking = useMarking(item);
  const bulk = useConfirmedMark(item, marking.mark);
  const check = useEpisodeCheck(item);
  const chapters = useHiddenChapters(
    item,
    check.answer?.found ? (check.answer.capped ?? 0) : 0,
  );
  const collection = useCollectionCheck(item);
  const { show } = useToast();
  const seasons = item.entries.some((entry) => entry.season);
  const deleted = check.answer?.found ? check.answer.deleted : [];
  // What the list's card says above it: chapters hidden, or deleted.
  const notice = (chapters.strip || deleted.length > 0) && (
    <div className="flex flex-col gap-3">
      {chapters.strip && <HiddenChapters {...chapters.strip} />}
      {deleted.length > 0 && (
        <DeletedChapters
          noun={check.noun}
          deleted={deleted}
          restoring={check.restoring}
          onRestore={(entries) => void check.restore(entries)}
        />
      )}
    </div>
  );
  // A new, still empty note that was opened from the menu.
  const [addingNote, setAddingNote] = useState(false);
  // The entry waiting on "are you sure?" before it is deleted.
  const [removing, setRemoving] = useState<Entry | null>(null);
  const showNote = Boolean(item.notes) || addingNote;
  const {
    addEntry,
    addMovie,
    removeEntry,
    moveEntry,
    renameEntry,
    setShort,
    setPosition,
    setEntryNote,
    setEntryTag,
    setNotes,
    newestFirst,
    toggleSort,
  } = useLibrary();
  const next = getContinueFrom(item);
  // Which first-visit tour this page has: none for collections and your own types.
  const tourKind: TitleKind | null =
    item.type === "movie"
      ? "movie"
      : item.type === "series" || item.type === "anime"
        ? "series"
        : item.type === "manga" ||
            item.type === "manhwa" ||
            item.type === "manhua" ||
            item.type === "novel"
          ? "reading"
          : null;
  // Picking entries to delete: on for one title at a time, not for a movie.
  const [picking, setPicking] = useState<{
    itemId: string;
    picked: string[];
  } | null>(null);
  const selecting = picking?.itemId === item.id ? picking : null;
  const canSelect = item.type !== "movie" && item.entries.length > 1;
  const noun = item.type === "collection" ? "film" : entryNoun(item.type);
  const rangePick = useRangePick(Boolean(selecting));
  const togglePick = (entryId: string) => {
    if (!selecting) return;
    const order = item.entries.map((entry) => entry.id);
    setPicking({
      ...selecting,
      picked: rangePick(order, selecting.picked, entryId),
    });
  };
  // Of the picked entries: which can be skipped, and which are already.
  const picks = item.entries.filter((entry) =>
    selecting?.picked.includes(entry.id),
  );
  const toUnskip = picks.filter((entry) => entry.skipped);
  const toSkip = picks.filter((entry) => !isFinished(entry));
  const skipPicked = (skipped: boolean) => {
    marking.skip(skipped ? toSkip : toUnskip, skipped);
    setPicking(null);
  };
  const deletePicked = () => {
    if (!selecting) return;
    const ids = selecting.picked;
    ids.forEach((id) => removeEntry(item.id, id));
    setPicking(null);
    show({
      variant: "success",
      title: "Deleted",
      description: `${ids.length} ${ids.length === 1 ? noun : `${noun}s`}`,
    });
  };
  // The season you're up to, or the latest when everything is done.
  // A skipped title still opens where you had got to.
  const openSeason =
    getContinueFrom({ ...item, skipped: undefined })?.season ??
    Math.max(1, ...item.entries.map((e) => e.season ?? 1));
  const editing = {
    itemId: item.id,
    sourced: Boolean(item.sourceId),
    all: item.entries,
    rename: (entry: Entry, title: string) => {
      renameEntry(item.id, entry.id, title);
      show({ variant: "success", title: "Renamed" });
    },
    remove: setRemoving,
    skip: (entry: Entry, skipped: boolean) => marking.skip([entry], skipped),
    titleSkipped: Boolean(item.skipped),
    unskipTitle: () => marking.skipTitle(false),
    move: (entryId: string, targetId: string) => {
      moveEntry(item.id, entryId, targetId);
      show({ variant: "success", title: "Moved" });
    },
    add: (season: number | undefined, number: number, title: string) => {
      addEntry(item.id, season, number, title);
      show({ variant: "success", title: `Added ${noun}` });
    },
    addMovie: (title: string, year?: string, film?: FilmDetails) => {
      addMovie(item.id, title, year, film);
      show({
        variant: "success",
        title: "Added to collection",
        description: <BoldNames names={[title]} />,
      });
    },
    setShort: (entry: Entry, isShort: boolean) => {
      setShort(item.id, entry.id, isShort);
      show({
        variant: "success",
        title: isShort ? "Marked as short" : "Marked as full length",
      });
    },
    setPosition: (entry: Entry, position?: number) => {
      setPosition(item.id, entry.id, position);
      show({ variant: "success", title: "Position saved" });
    },
    setNote: (entry: Entry, note: string) => {
      setEntryNote(item.id, entry.id, note);
      show({
        variant: "success",
        title: note.trim() ? "Note saved" : "Note removed",
      });
    },
    setTag: (entry: Entry, tag: string) => {
      setEntryTag(item.id, entry.id, tag);
      show({
        variant: "success",
        title: tag.trim() ? "Tag saved" : "Tag removed",
      });
    },
    newestFirst: newestFirst.has(item.id),
    toggleSort: () => toggleSort(item.id),
    selection: selecting
      ? {
          picked: selecting.picked,
          total: item.entries.length,
          noun: `${noun}s`,
          toggle: togglePick,
          selectAll: () =>
            setPicking({
              itemId: item.id,
              picked: item.entries.map((entry) => entry.id),
            }),
          setMany: (entryIds: string[], on: boolean) =>
            setPicking({
              ...selecting,
              picked: on
                ? [...new Set([...selecting.picked, ...entryIds])]
                : selecting.picked.filter((id) => !entryIds.includes(id)),
            }),
          cancel: () => setPicking(null),
          remove: deletePicked,
          // A skipped title is unskipped as a whole first.
          skip:
            item.type !== "movie" && !item.skipped
              ? {
                  toSkip: toSkip.length,
                  toUnskip: toUnskip.length,
                  summary: skipSummary(item.type, item.entries, toSkip),
                  run: skipPicked,
                }
              : undefined,
        }
      : undefined,
  };

  return (
    // Below 1024px, the same room at the bottom as the other pages.
    <div className="flex flex-col gap-3 max-lg:pb-[calc(2.25rem+env(safe-area-inset-bottom))]">
      {tourKind && <TitleTour kind={tourKind} />}
      <Locked locked={selecting !== null}>
        <ItemActions
          item={item}
          canSelect={canSelect}
          onSkip={marking.skipTitle}
          onToggleSelecting={() =>
            setPicking(selecting ? null : { itemId: item.id, picked: [] })
          }
          checkButton={
            item.type === "collection" ? (
              <CollectionCheckButton state={collection} />
            ) : canCheckEpisodes(item) ? (
              <EpisodeCheckButton state={check} />
            ) : null
          }
        />
      </Locked>
      {/* A movie is one film: its mark sits in its row, not in this strip. */}
      <Locked
        locked={selecting !== null}
        className="flex flex-col gap-3 empty:hidden"
      >
        {item.type !== "movie" && (
          <ContinueFrom item={item} onMarkNext={marking.markNext} />
        )}
        <NotesTabs key={item.id} item={item} adding={addingNote}>
          {showNote ? (
            <NotesCard
              notes={item.notes ?? ""}
              shownNotes={fillNote(item.notes ?? "", item)}
              unit={typeInfo(item.type).unit ?? undefined}
              autoFocus={addingNote}
              onSave={(notes) => {
                setNotes(item.id, notes);
                show({
                  variant: "success",
                  title: notes.trim() ? "Note saved" : "Note removed",
                });
              }}
              onClose={() => setAddingNote(false)}
            />
          ) : (
            <NotesStrip onAdd={() => setAddingNote(true)} />
          )}
        </NotesTabs>
        {item.type === "collection" && (
          <CollectionCheckResults item={item} state={collection} />
        )}
        {canCheckEpisodes(item) && <EpisodeCheckResults state={check} />}
      </Locked>
      <EntryEditingContext value={editing}>
        <div data-tour="title-entries" className="min-w-0">
          {seasons ? (
            <SeasonList
              type={item.type}
              entries={item.entries}
              openSeason={openSeason}
              notice={notice}
              nextId={next?.id}
              onToggle={marking.toggle}
              onMark={bulk.request}
            />
          ) : (
            <EntryList
              heading={listHeading(item.type)}
              type={item.type}
              entries={chapters.entries}
              notice={notice}
              nextId={next?.id}
              onToggle={marking.toggle}
              onMark={bulk.request}
            />
          )}
        </div>
      </EntryEditingContext>
      <MarkingBar type={item.type} marking={marking} />
      {bulk.dialog}
      {removing && (
        <ConfirmDialog
          title={`Delete ${rowTitle(item.type, removing)}?`}
          message={
            <>
              <BoldNames names={[rowTitle(item.type, removing)]} /> will be
              removed from {item.title}. Its progress and notes will be lost.
            </>
          }
          confirmLabel="Delete"
          confirmClassName="bg-pick text-on-pick"
          onConfirm={() => {
            marking.remove(removing);
            setRemoving(null);
          }}
          onCancel={() => setRemoving(null)}
        />
      )}
    </div>
  );
}
