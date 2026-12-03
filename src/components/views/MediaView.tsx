"use client";

import { useEffect, useState } from "react";
import { CollectionCheck } from "@/components/media/CollectionCheck";
import { ContinueFrom } from "@/components/media/ContinueFrom";
import { EpisodeCheck } from "@/components/media/EpisodeCheck";
import { EntryEditingContext } from "@/components/media/EntryEditing";
import { GroupSuggestion } from "@/components/media/GroupSuggestion";
import { MediaSkeleton } from "@/components/media/MediaSkeleton";
import { NotesCard } from "@/components/media/NotesCard";
import { ItemActions } from "@/components/media/ItemActions";
import { MarkingBar } from "@/components/media/MarkingBar";
import { useMarking } from "@/components/media/useMarking";
import { EntryList } from "@/components/media/EntryList";
import { SeasonList } from "@/components/media/SeasonList";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { ChevronIcon } from "@/components/ui/icons";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { listHeading } from "@/lib/entries";
import { getContinueFrom } from "@/lib/getContinueFrom";
import { suggestGroup } from "@/lib/group";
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
  const { showView } = useView();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), LOAD_MS);
    return () => clearTimeout(timer);
  }, []);

  const item = library.find((entry) => entry.id === id);
  if (!item) return null;
  if (loading) return <MediaSkeleton />;

  const { groupId } = item;
  const suggestion = dismissedSuggestions.has(item.id)
    ? undefined
    : suggestGroup(library, groups, item);

  return (
    <div className="flex flex-col gap-6">
      {groupId && (
        <Button
          variant="secondary"
          className="self-start pl-2"
          aria-label={`Back to ${groups[groupId]}`}
          onClick={() => showView({ name: "group", id: groupId })}
        >
          <span className="rotate-180">
            <ChevronIcon />
          </span>
          {groups[groupId]}
        </Button>
      )}
      {suggestion && (
        <GroupSuggestion
          suggestion={suggestion}
          onAccept={() =>
            suggestion.kind === "group"
              ? addToGroup(suggestion.id, [item.id])
              : createGroup(item.title, [item.id, suggestion.item.id])
          }
          onDismiss={() => {
            dismissSuggestion(item.id);
            // Turning it down covers the other title too.
            if (suggestion.kind === "item") {
              dismissSuggestion(suggestion.item.id);
            }
          }}
        />
      )}
      <MediaDetails item={item} />
    </div>
  );
}

function MediaDetails({ item }: { item: MediaItem }) {
  const marking = useMarking(item);
  const { show } = useToast();
  // A new, still empty note that was opened from the menu.
  const [addingNote, setAddingNote] = useState(false);
  const showNote = Boolean(item.notes) || addingNote;
  const {
    addEntry,
    addMovie,
    moveEntry,
    renameEntry,
    setShort,
    setPosition,
    setEntryNote,
    setNotes,
    newestFirst,
    toggleSort,
  } = useLibrary();
  const next = getContinueFrom(item);
  const openSeason = next?.season ?? 1;
  const editing = {
    itemId: item.id,
    all: item.entries,
    rename: (entry: Entry, title: string) =>
      renameEntry(item.id, entry.id, title),
    remove: marking.remove,
    move: (entryId: string, targetId: string) =>
      moveEntry(item.id, entryId, targetId),
    add: (season: number | undefined, number: number, title: string) =>
      addEntry(item.id, season, number, title),
    addMovie: (title: string, year?: string, film?: FilmDetails) => {
      addMovie(item.id, title, year, film);
      show({
        variant: "success",
        title: "Added to collection",
        description: title,
      });
    },
    setShort: (entry: Entry, isShort: boolean) =>
      setShort(item.id, entry.id, isShort),
    setPosition: (entry: Entry, position?: number) =>
      setPosition(item.id, entry.id, position),
    setNote: (entry: Entry, note: string) =>
      setEntryNote(item.id, entry.id, note),
    newestFirst: newestFirst.has(item.id),
    toggleSort: () => toggleSort(item.id),
  };

  return (
    <div className="flex flex-col gap-4">
      <ItemActions
        item={item}
        onAddNote={showNote ? undefined : () => setAddingNote(true)}
      />
      <ContinueFrom item={item} onMarkNext={marking.markNext} />
      {showNote && (
        <NotesCard
          notes={item.notes ?? ""}
          autoFocus={addingNote}
          onSave={(notes) => setNotes(item.id, notes)}
          onClose={() => setAddingNote(false)}
        />
      )}
      {item.type === "collection" && <CollectionCheck item={item} />}
      {/* Shows from TMDB or TVmaze, and reading from MangaUpdates. */}
      {(((item.type === "series" || item.type === "anime") &&
        (item.sourceId?.startsWith("tmdb:") ||
          item.sourceId?.startsWith("tvmaze:"))) ||
        (["manga", "manhwa", "manhua", "novel"].includes(item.type) &&
          item.sourceId?.startsWith("mangaupdates:"))) && (
        <EpisodeCheck item={item} />
      )}
      <EntryEditingContext value={editing}>
        {item.entries.some((entry) => entry.season) ? (
          <SeasonList
            type={item.type}
            entries={item.entries}
            openSeason={openSeason}
            nextId={next?.id}
            onToggle={marking.toggle}
            onMark={marking.mark}
          />
        ) : (
          <EntryList
            heading={listHeading(item.type)}
            type={item.type}
            entries={item.entries}
            nextId={next?.id}
            onToggle={marking.toggle}
            onMark={marking.mark}
          />
        )}
      </EntryEditingContext>
      <MarkingBar type={item.type} marking={marking} />
    </div>
  );
}
