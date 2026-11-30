"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { buildDummyEntries } from "@/data/dummy";
import {
  buildCustomItem,
  defaultEntryTitle,
  insertByNumber,
  insertByYear,
  type CustomMediaInput,
} from "@/lib/customMedia";
import type { Groups } from "@/lib/group";
import type { Entry, MediaItem, SearchResult } from "@/types/media";

interface LibraryContextValue {
  library: MediaItem[];
  findInLibrary: (result: SearchResult) => MediaItem | undefined;
  addItem: (result: SearchResult) => string;
  addCustom: (input: CustomMediaInput) => string;
  addEntry: (
    itemId: string,
    season: number | undefined,
    number: number,
    title: string,
  ) => void;
  /** A movie given a second release becomes a collection. */
  addMovie: (itemId: string, title: string, year?: string) => void;
  moveEntry: (itemId: string, entryId: string, targetId: string) => void;
  renameEntry: (itemId: string, entryId: string, title: string) => void;
  removeEntry: (itemId: string, entryId: string) => void;
  /** Puts a deleted entry back where it was, for Undo. */
  insertEntry: (itemId: string, entry: Entry, index: number) => void;
  setNotes: (itemId: string, notes: string) => void;
  updateDetails: (itemId: string, title: string, year?: number) => void;
  removeItems: (itemIds: string[]) => void;
  groups: Groups;
  createGroup: (name: string, itemIds: string[]) => void;
  addToGroup: (groupId: string, itemIds: string[]) => void;
  removeFromGroup: (itemId: string) => void;
  renameGroup: (groupId: string, name: string) => void;
  /** Keeps every title, without the group. */
  dissolveGroup: (groupId: string) => void;
  setTag: (itemId: string, tag?: string) => void;
  /** Titles whose group suggestion was turned down. */
  dismissedSuggestions: Set<string>;
  dismissSuggestion: (itemId: string) => void;
  /** Titles whose grouped list shows newest first. A view choice, not an edit. */
  newestFirst: Set<string>;
  toggleSort: (itemId: string) => void;
  toggleWatched: (itemId: string, entryId: string) => void;
  setWatched: (itemId: string, entryIds: string[], watched: boolean) => void;
  /** Puts entries back exactly as they were, for Undo. */
  restoreEntries: (
    itemId: string,
    previous: Entry[],
    progressAt: number | undefined,
  ) => void;
}

/** Marks a title as just edited, which moves it up the sidebar. */
const touch = (item: MediaItem): MediaItem => ({
  ...item,
  updatedAt: Date.now(),
});

const LibraryContext = createContext<LibraryContextValue | null>(null);

export function LibraryProvider({
  initialItems,
  initialGroups,
  children,
}: {
  initialItems: MediaItem[];
  initialGroups: Groups;
  children: ReactNode;
}) {
  const [library, setLibrary] = useState(initialItems);

  const findInLibrary = (result: SearchResult) =>
    library.find(
      (item) =>
        item.id === result.id ||
        ((item.type === result.type ||
          (result.type === "movie" && item.type === "collection")) &&
          item.title === result.title &&
          item.year === result.year),
    );

  const addItem = (result: SearchResult) => {
    const existing = findInLibrary(result);
    if (existing) return existing.id;
    const item = touch({ ...result, entries: buildDummyEntries(result) });
    setLibrary((items) => [item, ...items]);
    return item.id;
  };

  const addCustom = (input: CustomMediaInput) => {
    const item = touch(
      buildCustomItem(input, `custom-${Date.now().toString(36)}`),
    );
    setLibrary((items) => [item, ...items]);
    return item.id;
  };

  const updateItem = (
    itemId: string,
    update: (item: MediaItem) => MediaItem,
  ) => {
    setLibrary((items) =>
      items.map((item) => (item.id === itemId ? touch(update(item)) : item)),
    );
  };

  const addEntry = (
    itemId: string,
    season: number | undefined,
    number: number,
    title: string,
  ) =>
    updateItem(itemId, (item) => ({
      ...item,
      entries: insertByNumber(item.entries, {
        id: `${itemId}-added-${Date.now().toString(36)}-${number}`,
        title: title || defaultEntryTitle(item.type, number),
        season,
        number,
        watched: false,
      }),
    }));

  const addMovie = (itemId: string, title: string, year?: string) =>
    updateItem(itemId, (item) => ({
      ...item,
      type: "collection",
      entries: insertByYear(item.entries, {
        id: `${itemId}-added-${Date.now().toString(36)}`,
        title,
        releaseDate: year,
        number: item.entries.length + 1,
        watched: false,
      }),
    }));

  const moveEntry = (itemId: string, entryId: string, targetId: string) =>
    updateItem(itemId, (item) => {
      const from = item.entries.findIndex((entry) => entry.id === entryId);
      const to = item.entries.findIndex((entry) => entry.id === targetId);
      if (from < 0 || to < 0) return item;
      return {
        ...item,
        entries: item.entries
          .toSpliced(from, 1)
          .toSpliced(to, 0, item.entries[from]),
      };
    });

  const removeEntry = (itemId: string, entryId: string) =>
    updateItem(itemId, (item) => ({
      ...item,
      entries: item.entries.filter((entry) => entry.id !== entryId),
    }));

  const insertEntry = (itemId: string, entry: Entry, index: number) =>
    updateItem(itemId, (item) => ({
      ...item,
      entries: item.entries.toSpliced(index, 0, entry),
    }));

  const setNotes = (itemId: string, notes: string) =>
    updateItem(itemId, (item) => ({ ...item, notes }));

  const updateDetails = (itemId: string, title: string, year?: number) =>
    updateItem(itemId, (item) => ({
      ...item,
      title,
      year,
      // A movie's single entry carries the movie's name.
      entries:
        item.type === "movie"
          ? item.entries.map((entry) => ({ ...entry, title }))
          : item.entries,
    }));

  const removeItems = (itemIds: string[]) =>
    setLibrary((items) => items.filter((item) => !itemIds.includes(item.id)));

  const [groups, setGroups] = useState(initialGroups);

  const addToGroup = (groupId: string, itemIds: string[]) =>
    setLibrary((items) =>
      items.map((item) =>
        itemIds.includes(item.id) ? touch({ ...item, groupId }) : item,
      ),
    );

  const createGroup = (name: string, itemIds: string[]) => {
    const id = `group-${Date.now().toString(36)}`;
    setGroups((current) => ({ ...current, [id]: name }));
    addToGroup(id, itemIds);
  };

  const removeFromGroup = (itemId: string) =>
    updateItem(itemId, (item) => ({ ...item, groupId: undefined }));

  const renameGroup = (groupId: string, name: string) => {
    setGroups((current) => ({ ...current, [groupId]: name }));
    setLibrary((items) =>
      items.map((item) => (item.groupId === groupId ? touch(item) : item)),
    );
  };

  const dissolveGroup = (groupId: string) =>
    setLibrary((items) =>
      items.map((item) =>
        item.groupId === groupId
          ? touch({ ...item, groupId: undefined })
          : item,
      ),
    );

  const setTag = (itemId: string, tag?: string) =>
    updateItem(itemId, (item) => ({ ...item, tag }));

  const [dismissedSuggestions, setDismissed] = useState(
    () => new Set<string>(),
  );
  const dismissSuggestion = (itemId: string) =>
    setDismissed((current) => new Set(current).add(itemId));

  const [newestFirst, setNewestFirst] = useState(() => new Set<string>());
  const toggleSort = (itemId: string) =>
    setNewestFirst((current) => {
      const next = new Set(current);
      if (!next.delete(itemId)) next.add(itemId);
      return next;
    });

  const renameEntry = (itemId: string, entryId: string, title: string) =>
    updateEntries(itemId, (entry) =>
      entry.id === entryId ? { ...entry, title } : entry,
    );

  const updateEntries = (itemId: string, update: (entry: Entry) => Entry) =>
    updateItem(itemId, (item) => ({
      ...item,
      entries: item.entries.map(update),
    }));

  const toggleWatched = (itemId: string, entryId: string) => {
    const now = new Date();
    updateItem(itemId, (item) => {
      const marking = !item.entries.find((entry) => entry.id === entryId)
        ?.watched;
      return {
        ...item,
        // Only marking counts as progress, not unmarking.
        progressAt: marking ? now.getTime() : item.progressAt,
        entries: item.entries.map((entry) =>
          entry.id !== entryId
            ? entry
            : {
                ...entry,
                watched: marking,
                watchedAt: marking ? now.toISOString() : undefined,
              },
        ),
      };
    });
  };

  // No watched date: bulk catch-up wasn't all watched just now.
  const setWatched = (itemId: string, entryIds: string[], watched: boolean) => {
    const ids = new Set(entryIds);
    const now = Date.now();
    updateItem(itemId, (item) => ({
      ...item,
      progressAt: watched ? now : item.progressAt,
      entries: item.entries.map((entry) =>
        ids.has(entry.id) ? { ...entry, watched, watchedAt: undefined } : entry,
      ),
    }));
  };

  const restoreEntries = (
    itemId: string,
    previous: Entry[],
    progressAt: number | undefined,
  ) => {
    const byId = new Map(previous.map((entry) => [entry.id, entry]));
    updateItem(itemId, (item) => ({
      ...item,
      progressAt,
      entries: item.entries.map((entry) => byId.get(entry.id) ?? entry),
    }));
  };

  return (
    <LibraryContext
      value={{
        library,
        findInLibrary,
        addItem,
        addCustom,
        addEntry,
        addMovie,
        moveEntry,
        renameEntry,
        removeEntry,
        insertEntry,
        setNotes,
        updateDetails,
        removeItems,
        groups,
        createGroup,
        addToGroup,
        removeFromGroup,
        renameGroup,
        dissolveGroup,
        setTag,
        dismissedSuggestions,
        dismissSuggestion,
        newestFirst,
        toggleSort,
        toggleWatched,
        setWatched,
        restoreEntries,
      }}
    >
      {children}
    </LibraryContext>
  );
}

export function useLibrary() {
  const context = useContext(LibraryContext);
  if (!context)
    throw new Error("useLibrary must be used inside LibraryProvider");
  return context;
}
