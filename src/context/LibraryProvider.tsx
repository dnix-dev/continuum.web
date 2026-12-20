"use client";

import { MAX_PINS } from "@/lib/pins";
import { isInLibrary } from "@/lib/libraryMatch";
import { isFinished } from "@/lib/status";
import { copyChange, filmCopies } from "@/lib/collectionCheck";
import { CopyNames, type Copy } from "@/components/ui/CopyNames";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { isMovieType } from "@/lib/entries";
import {
  isEmptyLink,
  isEmptySource,
  type ItemLink,
  type ItemSource,
} from "@/lib/sources";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { fetchLibrary } from "@/app/app/actions";
import { initTours } from "@/components/tour/tourState";
import {
  buildCustomItem,
  defaultEntryTitle,
  insertByNumber,
  insertByYear,
  type CustomMediaInput,
} from "@/lib/customMedia";
import type { Groups } from "@/lib/group";
import { newId } from "@/lib/ids";
import type {
  GroupKind,
  LibraryData,
  LibraryOp,
  SeriesOrder,
} from "@/lib/libraryOps";
import { groupsOf, inGroup, withGroups } from "@/lib/membership";
import type {
  Entry,
  MediaItem,
  SearchResult,
  FilmDetails,
} from "@/types/media";
import { savesSettled, useSaveQueue } from "./saveQueue";

interface LibraryContextValue {
  library: MediaItem[];
  /** Fetches the library again, for what changed on the server. */
  reload: () => Promise<void>;
  /** Set when a change could not be saved. */
  saveError: string;
  dismissSaveError: () => void;
  findInLibrary: (result: SearchResult) => MediaItem | undefined;
  /** Waits for the server, which builds the episode list. */
  addItem: (
    result: SearchResult,
    chapters?: number,
    read?: number,
  ) => Promise<string | undefined>;
  addCustom: (input: CustomMediaInput) => string;
  addEntry: (
    itemId: string,
    season: number | undefined,
    number: number,
    title: string,
  ) => void;
  /** A movie given a second release becomes a collection. */
  addMovie: (
    itemId: string,
    title: string,
    year?: string,
    film?: FilmDetails,
  ) => void;
  setShort: (itemId: string, entryId: string, isShort: boolean) => void;
  setPosition: (itemId: string, entryId: string, position?: number) => void;
  /** An empty string removes the note. */
  setEntryNote: (itemId: string, entryId: string, note: string) => void;
  setEntryLink: (itemId: string, entryId: string, link?: ItemLink) => void;
  /** An empty string removes the tag. */
  setEntryTag: (itemId: string, entryId: string, tag: string) => void;
  moveEntry: (itemId: string, entryId: string, targetId: string) => void;
  renameEntry: (itemId: string, entryId: string, title: string) => void;
  removeEntry: (itemId: string, entryId: string) => void;
  /** Puts a deleted entry back where it was, for Undo. */
  insertEntry: (itemId: string, entry: Entry, index: number) => void;
  /** Brings back source episodes you deleted, then fetches the list again. */
  restoreDeleted: (itemId: string, entryIds: string[]) => Promise<void>;
  /** Lifts a chapter total set below the source's. */
  showAllChapters: (itemId: string) => Promise<void>;
  setNotes: (itemId: string, notes: string) => void;
  /** Where it is watched or read; nothing clears it. */
  setSource: (itemId: string, source?: ItemSource) => void;
  setLink: (itemId: string, link?: ItemLink) => void;
  updateDetails: (itemId: string, title: string, year?: number) => void;
  renameTitle: (itemId: string, title: string) => void;
  /** Shows a poster the server has already saved. */
  showPoster: (itemId: string, url: string | undefined, own: boolean) => void;
  removeItems: (itemIds: string[]) => void;
  groups: Groups;
  /** Returns the new group's id. */
  createGroup: (name: string, itemIds: string[]) => string;
  /** The groups with an order of their own, or numbered, by group id. */
  orders: LibraryData["orders"];
  /** Puts a group's titles in this order (every title of it). */
  reorderGroup: (groupId: string, itemIds: string[]) => void;
  /** Shows or hides the rank numbers on a group's titles. */
  setGroupRanked: (groupId: string, ranked: boolean) => void;
  addToGroup: (groupId: string, itemIds: string[]) => void;
  removeFromGroup: (groupId: string, itemId: string) => void;
  renameGroup: (groupId: string, name: string) => void;
  /** Keeps every title, without the group. */
  dissolveGroup: (groupId: string) => void;
  /** Link token of each shared group, for the owner. */
  shares: Record<string, string>;
  /** Times each shared group was imported, as of the last load. */
  imports: Record<string, number>;
  /** Imported groups that can be checked for new titles. */
  updatable: Set<string>;
  /** Linked copies of a ranked list whose order is not the creator's. */
  orderDiffers: Set<string>;
  /** Unlinked groups whose creator can be followed again. */
  relinkable: Set<string>;
  sourceGone: Set<string>;
  /** Followed groups, with what their creator has in them. */
  follows: LibraryData["follows"];
  /** Groups others would not see listed, for one just like it. */
  unlisted: LibraryData["unlisted"];
  /** What each group's creator says about it. */
  descriptions: LibraryData["descriptions"];
  /** Sets (or with empty text clears) your own group's description. */
  describeGroup: (groupId: string, description: string) => void;
  /** Shared groups whose followers get the entries typed in by hand. */
  sharingEntries: Set<string>;
  setShareEntries: (groupId: string, on: boolean) => void;
  /** Shared groups that pass on where each title is watched or read. */
  sharingSources: Set<string>;
  setShareSources: (groupId: string, on: boolean) => void;
  /** Shared groups that pass on the titles typed in with "Add your own". */
  sharingOwnTitles: Set<string>;
  setShareOwnTitles: (groupId: string, on: boolean) => void;
  /** Shared groups reached by link only. */
  linkOnly: Set<string>;
  setShareListed: (groupId: string, on: boolean) => void;
  /** Shared groups that may not be listed, and why. */
  held: LibraryData["held"];
  sharingBlocked: boolean;
  isAdmin: boolean;
  /** Copies still following each shared group. */
  followers: Record<string, number>;
  hearts: Record<string, number>;
  /** What each shared group was said to be, by group id. */
  kinds: Record<string, GroupKind>;
  /** How each shared series is ordered, by group id. */
  seriesOrders: Record<string, SeriesOrder>;
  /** Makes the group's link; the link shows once the server has it. */
  shareGroup: (
    groupId: string,
    kind: GroupKind,
    order?: SeriesOrder,
  ) => Promise<void>;
  setShareKind: (groupId: string, kind: GroupKind) => void;
  setShareOrder: (groupId: string, order: SeriesOrder) => void;
  /** Kills the group's link; copies people made are not affected. */
  unshareGroup: (groupId: string) => void;
  setTag: (itemId: string, tag?: string) => void;
  /** Titles whose group suggestion was turned down. */
  dismissedSuggestions: Set<string>;
  dismissSuggestion: (itemId: string) => void;
  /** Titles whose grouped list shows newest first. A view choice, not an edit. */
  newestFirst: Set<string>;
  toggleSort: (itemId: string) => void;
  toggleWatched: (itemId: string, entryId: string) => void;
  setWatched: (
    itemId: string,
    entryIds: string[],
    watched: boolean,
    /** The time to date them with, or `false` for none. Left out: now, for films only. */
    at?: string | false,
  ) => void;
  /** Passes over an entry that isn't watched, or takes that back. */
  setSkipped: (itemId: string, entryIds: string[], skipped: boolean) => void;
  /** Skips or unskips a whole title; returns what undoes it. */
  setTitleSkipped: (itemId: string, skipped: boolean) => () => void;
  /** Pins a title to the dashboard, up to the limit, or unpins it. */
  setPinned: (itemId: string, pinned: boolean) => void;
  /** Puts back titles just unpinned. */
  repin: (itemIds: string[]) => void;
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

/** Away from the app for longer than this, and it fetches again on return. */
const AWAY_MS = 5 * 60 * 1000;

const LibraryContext = createContext<LibraryContextValue | null>(null);

/**
 * Holds the library on screen. Each change is applied here at once and then
 * saved to the account.
 */
export function LibraryProvider({
  initial,
  readOnly = false,
  children,
}: {
  initial: LibraryData;
  /** Changes show on screen but are never sent: for pictures of the app. */
  readOnly?: boolean;
  children: ReactNode;
}) {
  const { show } = useToast();
  const [library, setLibrary] = useState(initial.items);
  const [groups, setGroups] = useState(initial.groups);
  const [shares, setShares] = useState(initial.shares);
  const [imports, setImports] = useState(initial.imports);
  const [updatable, setUpdatable] = useState(() => new Set(initial.updatable));
  const [orderDiffers, setOrderDiffers] = useState(
    () => new Set(initial.orderDiffers),
  );
  const [follows, setFollows] = useState(initial.follows);
  const [unlisted, setUnlisted] = useState(initial.unlisted);
  const [descriptions, setDescriptions] = useState(initial.descriptions);
  const [linkOnly, setLinkOnly] = useState(() => new Set(initial.linkOnly));
  const [held, setHeld] = useState(initial.held);
  const [sharingBlocked, setSharingBlocked] = useState(initial.sharingBlocked);
  const [isAdmin, setIsAdmin] = useState(initial.isAdmin);
  const [orders, setOrders] = useState(initial.orders);
  // Before anything below draws: the tours read this when they mount.
  useState(() => initTours(initial.tours));
  const [sharingEntries, setSharingEntries] = useState(
    () => new Set(initial.sharingEntries),
  );
  const [sharingSources, setSharingSources] = useState(
    () => new Set(initial.sharingSources),
  );
  const [sharingOwnTitles, setSharingOwnTitles] = useState(
    () => new Set(initial.sharingOwnTitles),
  );
  const [sourceGone, setSourceGone] = useState(
    () => new Set(initial.sourceGone),
  );
  const [relinkable, setRelinkable] = useState(
    () => new Set(initial.relinkable),
  );
  const [followers, setFollowers] = useState(initial.followers);
  const [hearts, setHearts] = useState(initial.hearts);
  const [kinds, setKinds] = useState(initial.kinds);
  const [seriesOrders, setSeriesOrders] = useState(initial.seriesOrders);
  const [dismissedSuggestions, setDismissed] = useState(
    () => new Set(initial.dismissed),
  );
  const [newestFirst, setNewestFirst] = useState(
    () => new Set(initial.newestFirst),
  );

  const apply = (data: LibraryData) => {
    setLibrary(data.items);
    setGroups(data.groups);
    setShares(data.shares);
    setImports(data.imports);
    setKinds(data.kinds);
    setSeriesOrders(data.seriesOrders);
    setUpdatable(new Set(data.updatable));
    setOrderDiffers(new Set(data.orderDiffers));
    setFollows(data.follows);
    setUnlisted(data.unlisted);
    setDescriptions(data.descriptions);
    setSharingEntries(new Set(data.sharingEntries));
    setSharingSources(new Set(data.sharingSources));
    setSharingOwnTitles(new Set(data.sharingOwnTitles));
    setLinkOnly(new Set(data.linkOnly));
    setHeld(data.held);
    setSharingBlocked(data.sharingBlocked);
    setIsAdmin(data.isAdmin);
    setOrders(data.orders);
    initTours(data.tours);
    setRelinkable(new Set(data.relinkable));
    setSourceGone(new Set(data.sourceGone));
    setFollowers(data.followers);
    setHearts(data.hearts);
    setDismissed(new Set(data.dismissed));
    setNewestFirst(new Set(data.newestFirst));
  };
  const { save, error, dismissError } = useSaveQueue(apply);

  const busy = useRef(false);
  // Waits for changes still on their way, so the fetch can't undo them.
  const refresh = async () => {
    if (readOnly || busy.current) return;
    busy.current = true;
    try {
      await savesSettled();
      const data = await fetchLibrary();
      // Signed out meanwhile: a full load, which drops the data from memory.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      if (!data) return window.location.assign("/");
      apply(data);
    } catch {
      // Quietly: it tries again the next time you come back.
    } finally {
      busy.current = false;
    }
  };

  // Back to the app after a while away, perhaps from another device's changes:
  // fetch again by itself.
  const hiddenAt = useRef(0);
  const refreshRef = useRef(refresh);
  useEffect(() => {
    refreshRef.current = refresh;
  });
  useEffect(() => {
    if (readOnly) return;
    const onChange = () => {
      if (document.visibilityState === "hidden") hiddenAt.current = Date.now();
      else if (hiddenAt.current && Date.now() - hiddenAt.current > AWAY_MS) {
        hiddenAt.current = 0;
        void refreshRef.current();
      }
    };
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, [readOnly]);
  const send = (op: LibraryOp) => {
    if (!readOnly) void save(op);
  };

  const find = (itemId: string) => library.find((item) => item.id === itemId);

  const updateItem = (
    itemId: string,
    update: (item: MediaItem) => MediaItem,
  ) => {
    setLibrary((items) =>
      items.map((item) => (item.id === itemId ? touch(update(item)) : item)),
    );
  };

  const findInLibrary = (result: SearchResult) =>
    library.find((item) => isInLibrary(item, result));

  const addItem = async (
    result: SearchResult,
    chapters?: number,
    read?: number,
  ) => {
    const existing = findInLibrary(result);
    if (existing) return existing.id;
    if (readOnly) return undefined;
    const outcome = await save({
      type: "addFromSearch",
      itemId: newId(),
      resultId: result.id,
      chapters,
      read,
    });
    if (!outcome.ok || !outcome.item) return undefined;
    const item = outcome.item;
    setLibrary((items) => [item, ...items]);
    fillFromCopies(item, item.entries);
    return item.id;
  };

  const addCustom = (input: CustomMediaInput) => {
    const item = touch(buildCustomItem(input, newId()));
    setLibrary((items) => [item, ...items]);
    send({ type: "addCustom", itemId: item.id, input });
    return item.id;
  };

  const addEntry = (
    itemId: string,
    season: number | undefined,
    number: number,
    title: string,
  ) => {
    const entryId = newId();
    updateItem(itemId, (item) => ({
      ...item,
      entries: insertByNumber(item.entries, {
        id: entryId,
        title: title || defaultEntryTitle(item.type, number),
        season,
        number,
        watched: false,
      }),
    }));
    send({ type: "addEntry", itemId, entryId, season, number, title });
  };

  const addMovie = (
    itemId: string,
    title: string,
    year?: string,
    film?: FilmDetails,
  ) => {
    const entryId = newId();
    const into = find(itemId);
    updateItem(itemId, (item) => ({
      ...item,
      type: "collection",
      newEntriesAt: Date.now(),
      removedFilms: item.removedFilms?.filter((id) => id !== film?.tmdbId),
      entries: insertByYear(item.entries, {
        id: entryId,
        title,
        ...film,
        // The whole date when the source gave one, else the year.
        releaseDate: film?.releaseDate ?? year,
        number: item.entries.length + 1,
        // A film from the source's list has no added date (see the globe mark).
        addedAt: film?.fromSource ? undefined : new Date().toISOString(),
        watched: false,
      }),
    }));
    send({
      type: "addMovie",
      itemId,
      entryId,
      title,
      year,
      date: film?.releaseDate,
      isShort: film?.isShort,
      isSpecial: film?.isSpecial,
      tmdbId: film?.tmdbId,
      runtime: film?.runtime,
      fromSource: film?.fromSource,
    });
    if (into) {
      const added = { id: entryId, title, ...film, watched: false };
      fillFromCopies(
        { ...into, type: "collection", entries: [...into.entries, added] },
        [added],
      );
    }
  };

  const moveEntry = (itemId: string, entryId: string, targetId: string) => {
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
    send({ type: "moveEntry", itemId, entryId, targetId });
  };

  const renameEntry = (itemId: string, entryId: string, title: string) => {
    updateItem(itemId, (item) => ({
      ...item,
      entries: item.entries.map((entry) =>
        entry.id === entryId ? { ...entry, title } : entry,
      ),
    }));
    send({ type: "renameEntry", itemId, entryId, title });
  };

  const setShort = (itemId: string, entryId: string, isShort: boolean) => {
    updateItem(itemId, (item) => ({
      ...item,
      entries: item.entries.map((entry) =>
        entry.id === entryId ? { ...entry, isShort, isSpecial: false } : entry,
      ),
    }));
    send({ type: "setShort", itemId, entryId, isShort });
  };

  const patchEntry = (
    itemId: string,
    entryId: string,
    changes: Partial<Entry>,
  ) =>
    updateItem(itemId, (item) => ({
      ...item,
      entries: item.entries.map((entry) =>
        entry.id === entryId ? { ...entry, ...changes } : entry,
      ),
    }));

  const stopAt = (itemId: string, entryId: string, position?: number) => {
    const positionAt = position ? new Date().toISOString() : undefined;
    patchEntry(itemId, entryId, { position, positionAt });
    send({
      type: "setPosition",
      itemId,
      entryId,
      position: position ?? null,
    });
  };

  // A film listed twice keeps one stopping point. A copy already watched, or
  // too short for it, is left alone.
  const setPosition = (itemId: string, entryId: string, position?: number) => {
    stopAt(itemId, entryId, position);
    const entry = find(itemId)?.entries.find((other) => other.id === entryId);
    if (!entry) return;
    for (const copy of filmCopies(library, itemId, entry)) {
      const { watched, skipped, runtime } = copy.entry;
      if (watched || skipped || (position && runtime && position > runtime))
        continue;
      stopAt(copy.item.id, copy.entry.id, position);
    }
  };

  const setEntryNote = (itemId: string, entryId: string, note: string) => {
    patchEntry(itemId, entryId, { note: note || undefined });
    send({ type: "setEntryNote", itemId, entryId, note });
  };

  const setEntryLink = (itemId: string, entryId: string, link?: ItemLink) => {
    patchEntry(itemId, entryId, { link });
    send({ type: "setEntryLink", itemId, entryId, link: link ?? null });
  };

  const setEntryTag = (itemId: string, entryId: string, tag: string) => {
    patchEntry(itemId, entryId, { tag: tag || undefined });
    send({ type: "setEntryTag", itemId, entryId, tag });
  };

  const removeEntry = (itemId: string, entryId: string) => {
    updateItem(itemId, (item) => {
      const tmdbId = item.entries.find((entry) => entry.id === entryId)?.tmdbId;
      return {
        ...item,
        entries: item.entries.filter((entry) => entry.id !== entryId),
        removedFilms:
          tmdbId && !item.removedFilms?.includes(tmdbId)
            ? [...(item.removedFilms ?? []), tmdbId]
            : item.removedFilms,
      };
    });
    send({ type: "removeEntry", itemId, entryId });
  };

  const insertEntry = (itemId: string, entry: Entry, index: number) => {
    updateItem(itemId, (item) => ({
      ...item,
      entries: item.entries.toSpliced(index, 0, entry),
    }));
    send({ type: "restoreEntry", itemId, entry, index });
  };

  const restoreDeleted = async (itemId: string, entryIds: string[]) => {
    send({ type: "restoreHidden", itemId, entryIds });
    // They are not in the list here, so fetch it as the server now has it.
    await refresh();
  };

  const showAllChapters = async (itemId: string) => {
    send({ type: "liftChapterLimit", itemId });
    await refresh();
  };

  /** Sets exact watched values; used for ticks, bulk marking and Undo. */
  const writeWatched = (
    itemId: string,
    changed: Entry[],
    progressAt: number | undefined,
  ) => {
    const byId = new Map(changed.map((entry) => [entry.id, entry]));
    updateItem(itemId, (item) => ({
      ...item,
      progressAt,
      entries: item.entries.map((entry) => byId.get(entry.id) ?? entry),
    }));
    send({
      type: "setWatched",
      itemId,
      entries: changed.map((entry) => ({
        id: entry.id,
        watched: entry.watched,
        skipped: entry.skipped,
        watchedAt: entry.watchedAt,
        position: entry.position,
        positionAt: entry.positionAt,
      })),
      progressAt: progressAt ?? null,
    });
  };

  // How the other copies of a film stood before a mark changed them, by the
  // entry that was marked, for Undo.
  const copiesBefore = useRef(
    new Map<string, { itemId: string; entry: Entry; progressAt?: number }[]>(),
  );

  // Says which other titles a mark reached, as they may not be on screen.
  const tellCopies = (title: string, copies: Copy[]) => {
    if (!copies.length) return;
    show({
      variant: "info",
      title,
      description:
        copies.length > 3 ? (
          `${copies.length} copies in your library`
        ) : (
          <CopyNames copies={copies} />
        ),
    });
  };

  // A film added when it is already listed elsewhere starts where that copy is:
  // watched on the same date, or stopped at the same point.
  const fillFromCopies = (item: MediaItem, added: Entry[]) => {
    const all = [item, ...library.filter((other) => other.id !== item.id)];
    const watched: Entry[] = [];
    const skipped: Entry[] = [];
    let progressAt = item.progressAt;
    for (const entry of added) {
      if (entry.watched || entry.skipped) continue;
      const copies = filmCopies(all, item.id, entry);
      const seen = copies.find((copy) => copy.entry.watched);
      if (seen) {
        const { watchedAt } = seen.entry;
        watched.push({ ...entry, watched: true, watchedAt });
        progressAt = Math.max(progressAt ?? 0, seen.item.progressAt ?? 0);
        continue;
      }
      if (copies.some((copy) => copy.entry.skipped)) {
        skipped.push({ ...entry, skipped: true });
        continue;
      }
      const stopped = copies.find(
        ({ entry: { position } }) =>
          position && (!entry.runtime || position <= entry.runtime),
      );
      if (stopped) stopAt(item.id, entry.id, stopped.entry.position);
    }
    if (watched.length) {
      writeWatched(item.id, watched, progressAt || undefined);
      tellCopies(
        "Marked watched, as your other copy is",
        watched.map((entry) => ({ item, entry })),
      );
    }
    if (skipped.length) {
      writeWatched(item.id, skipped, item.progressAt);
      tellCopies(
        "Marked skipped, as your other copy is",
        skipped.map((entry) => ({ item, entry })),
      );
    }
  };

  const writeTitleSkipped = (itemId: string, skipped: boolean) => {
    updateItem(itemId, (item) => ({ ...item, skipped: skipped || undefined }));
    send({ type: "updateItem", itemId, skipped });
  };

  /** A mark, carried to the same film listed elsewhere. */
  const applyWatched = (
    itemId: string,
    changed: Entry[],
    progressAt: number | undefined,
  ) => {
    const before = find(itemId)?.entries ?? [];
    writeWatched(itemId, changed, progressAt);
    const byItem = new Map<string, { item: MediaItem; entries: Entry[] }>();
    // Which message names each copy, by what happened to it.
    const told = new Map<string, Copy[]>();
    for (const state of changed) {
      const was = before.find((entry) => entry.id === state.id) ?? state;
      const copies = filmCopies(library, itemId, state).flatMap((copy) => {
        const next = copyChange(was, state, copy.entry);
        return next ? [{ ...copy, next }] : [];
      });
      copiesBefore.current.set(
        state.id,
        copies.map(({ item, entry }) => ({
          itemId: item.id,
          entry,
          progressAt: item.progressAt,
        })),
      );
      for (const { item, next } of copies) {
        const found = byItem.get(item.id) ?? { item, entries: [] };
        found.entries.push(next);
        byItem.set(item.id, found);
        const title = next.watched
          ? "Also marked watched"
          : next.skipped
            ? "Also skipped"
            : was.skipped
              ? "Also unskipped"
              : "Also marked unwatched";
        told.set(title, [...(told.get(title) ?? []), { item, entry: next }]);
      }
    }
    for (const [title, copies] of told) tellCopies(title, copies);
    for (const { item, entries } of byItem.values()) {
      const marked = entries.some((entry) => entry.watched);
      writeWatched(item.id, entries, marked ? progressAt : item.progressAt);
    }
  };

  /** Undo: the marked entries, and the copies the mark changed, as they were. */
  const restoreEntries = (
    itemId: string,
    previous: Entry[],
    progressAt: number | undefined,
  ) => {
    writeWatched(itemId, previous, progressAt);
    for (const { id } of previous) {
      for (const copy of copiesBefore.current.get(id) ?? []) {
        writeWatched(copy.itemId, [copy.entry], copy.progressAt);
      }
      copiesBefore.current.delete(id);
    }
  };

  const setTitleSkipped = (itemId: string, skipped: boolean) => {
    const item = find(itemId);
    if (!item) return () => {};
    if (item.type !== "movie" && (skipped || item.skipped)) {
      writeTitleSkipped(itemId, skipped);
      return () => writeTitleSkipped(itemId, !skipped);
    }
    // A movie, or films skipped one by one: the entries carry it, so it
    // reaches the other copies.
    const changed = item.entries.filter((entry) =>
      skipped ? !isFinished(entry) : entry.skipped,
    );
    applyWatched(
      itemId,
      changed.map((entry) => ({ ...entry, skipped: skipped || undefined })),
      item.progressAt,
    );
    return () => restoreEntries(itemId, changed, item.progressAt);
  };

  const toggleWatched = (itemId: string, entryId: string) => {
    const item = find(itemId);
    const entry = item?.entries.find((other) => other.id === entryId);
    if (!item || !entry) return;
    const now = new Date();
    const marking = !entry.watched;
    applyWatched(
      itemId,
      [
        {
          ...entry,
          watched: marking,
          skipped: undefined,
          watchedAt: marking ? now.toISOString() : undefined,
          position: marking ? undefined : entry.position,
          positionAt: marking ? undefined : entry.positionAt,
        },
      ],
      // Only marking counts as progress, not unmarking.
      marking ? now.getTime() : item.progressAt,
    );
  };

  // Unless told when, films get the date they are marked, as one by one would;
  // a run of episodes or chapters caught up in bulk wasn't all watched just now.
  const setWatched = (
    itemId: string,
    entryIds: string[],
    watched: boolean,
    at?: string | false,
  ) => {
    const item = find(itemId);
    if (!item) return;
    const ids = new Set(entryIds);
    const now = new Date();
    const when = at ?? (isMovieType(item.type) ? now.toISOString() : undefined);
    applyWatched(
      itemId,
      item.entries
        .filter((entry) => ids.has(entry.id))
        .map((entry) => ({
          ...entry,
          watched,
          skipped: watched ? undefined : entry.skipped,
          watchedAt: watched && when ? when : undefined,
          position: watched ? undefined : entry.position,
          positionAt: watched ? undefined : entry.positionAt,
        })),
      // Ones marked as seen earlier are history: the last thing done stays last.
      watched && at !== false
        ? at
          ? Date.parse(at)
          : now.getTime()
        : item.progressAt,
    );
  };

  // Skipping is not progress: no date, and the stopping point is kept for later.
  const setSkipped = (itemId: string, entryIds: string[], skipped: boolean) => {
    const item = find(itemId);
    if (!item) return;
    const ids = new Set(entryIds);
    applyWatched(
      itemId,
      item.entries
        .filter((entry) => ids.has(entry.id) && !entry.watched)
        .map((entry) => ({ ...entry, skipped: skipped || undefined })),
      item.progressAt,
    );
  };

  const setNotes = (itemId: string, notes: string) => {
    updateItem(itemId, (item) => ({ ...item, notes }));
    send({ type: "updateItem", itemId, notes: notes || null });
  };

  const setSource = (itemId: string, source?: ItemSource) => {
    const next = isEmptySource(source) ? undefined : source;
    updateItem(itemId, (item) => ({ ...item, source: next }));
    send({ type: "updateItem", itemId, source: next ?? null });
  };

  const setLink = (itemId: string, link?: ItemLink) => {
    const next = isEmptyLink(link) ? undefined : link;
    updateItem(itemId, (item) => ({ ...item, link: next }));
    send({ type: "updateItem", itemId, link: next ?? null });
  };

  const setTag = (itemId: string, tag?: string) => {
    updateItem(itemId, (item) => ({ ...item, tag }));
    send({ type: "updateItem", itemId, tag: tag ?? null });
  };

  // A movie's single entry carries the movie's name.
  const named = (item: MediaItem, title: string): MediaItem => ({
    ...item,
    title,
    entries:
      item.type === "movie"
        ? item.entries.map((entry) => ({ ...entry, title }))
        : item.entries,
  });

  const updateDetails = (itemId: string, title: string, year?: number) => {
    updateItem(itemId, (item) => ({ ...named(item, title), year }));
    send({ type: "updateItem", itemId, title, year: year ?? null });
  };

  const renameTitle = (itemId: string, title: string) => {
    updateItem(itemId, (item) => named(item, title));
    send({ type: "updateItem", itemId, title });
  };

  const showPoster = (
    itemId: string,
    posterUrl: string | undefined,
    ownPoster: boolean,
  ) => updateItem(itemId, (item) => ({ ...item, posterUrl, ownPoster }));

  const removeItems = (itemIds: string[]) => {
    setLibrary((items) => items.filter((item) => !itemIds.includes(item.id)));
    send({ type: "removeItems", itemIds });
  };

  // Adds the group to each title's groups; a title keeps the others it is in.
  const joinGroup = (groupId: string, itemIds: string[]) => {
    setLibrary((items) =>
      items.map((item) =>
        itemIds.includes(item.id) && !inGroup(item, groupId)
          ? touch(withGroups(item, [...groupsOf(item), groupId]))
          : item,
      ),
    );
  };

  const addToGroup = (groupId: string, itemIds: string[]) => {
    joinGroup(groupId, itemIds);
    // A group that has an order takes new titles at its end.
    setOrders((current) => {
      const own = current[groupId];
      if (!own?.order.length) return current;
      const fresh = [...new Set(itemIds)].filter(
        (id) => !own.order.includes(id),
      );
      return {
        ...current,
        [groupId]: { ...own, order: [...own.order, ...fresh] },
      };
    });
    send({ type: "addToGroup", groupId, itemIds });
  };

  const createGroup = (name: string, itemIds: string[]) => {
    const groupId = newId();
    setGroups((current) => ({ ...current, [groupId]: name }));
    joinGroup(groupId, itemIds);
    send({ type: "createGroup", groupId, name, itemIds });
    return groupId;
  };

  const reorderGroup = (groupId: string, itemIds: string[]) => {
    setOrders((current) => ({
      ...current,
      [groupId]: { ranked: current[groupId]?.ranked ?? false, order: itemIds },
    }));
    send({ type: "reorderGroup", groupId, itemIds });
  };

  const setGroupRanked = (groupId: string, ranked: boolean) => {
    setOrders((current) => {
      const next = { ...current };
      const order = current[groupId]?.order ?? [];
      if (!ranked && !order.length) delete next[groupId];
      else next[groupId] = { ranked, order };
      return next;
    });
    send({ type: "setGroupRanked", groupId, ranked });
  };

  // Takes the title out of this group only.
  const leaveGroup = (groupId: string, itemIds: string[]) => {
    setOrders((current) => {
      const own = current[groupId];
      if (!own?.order.length) return current;
      const order = own.order.filter((id) => !itemIds.includes(id));
      const next = { ...current };
      // A group with no titles is gone, as the server tidies it.
      if (order.length) next[groupId] = { ...own, order };
      else delete next[groupId];
      return next;
    });
    setLibrary((items) =>
      items.map((item) =>
        itemIds.includes(item.id) && inGroup(item, groupId)
          ? touch(
              withGroups(
                item,
                groupsOf(item).filter((id) => id !== groupId),
              ),
            )
          : item,
      ),
    );
  };

  const removeFromGroup = (groupId: string, itemId: string) => {
    leaveGroup(groupId, [itemId]);
    send({ type: "removeFromGroup", groupId, itemIds: [itemId] });
  };

  const dissolveGroup = (groupId: string) => {
    const itemIds = library
      .filter((item) => inGroup(item, groupId))
      .map((item) => item.id);
    leaveGroup(groupId, itemIds);
    send({ type: "removeFromGroup", groupId, itemIds });
  };

  const shareGroup = async (
    groupId: string,
    kind: GroupKind,
    order?: SeriesOrder,
  ) => {
    if (readOnly) return;
    const outcome = await save({ type: "shareGroup", groupId, kind, order });
    if (outcome.ok && outcome.shareToken) {
      const token = outcome.shareToken;
      // As the server makes a new link: link only, typed entries and own
      // titles included.
      setLinkOnly((current) => new Set(current).add(groupId));
      setSharingEntries((current) => new Set(current).add(groupId));
      setSharingOwnTitles((current) => new Set(current).add(groupId));
      setShares((current) => ({ ...current, [groupId]: token }));
      setKinds((current) => ({ ...current, [groupId]: kind }));
      if (kind === "series") {
        setSeriesOrders((current) => ({
          ...current,
          [groupId]: order ?? "custom",
        }));
      }
    }
  };

  const setShareOrder = (groupId: string, order: SeriesOrder) => {
    setSeriesOrders((current) => ({ ...current, [groupId]: order }));
    send({ type: "setShareOrder", groupId, order });
  };

  const setShareKind = (groupId: string, kind: GroupKind) => {
    setKinds((current) => ({ ...current, [groupId]: kind }));
    setSeriesOrders((current) => {
      const next = { ...current };
      if (kind === "series") next[groupId] = next[groupId] ?? "custom";
      else delete next[groupId];
      return next;
    });
    send({ type: "setShareKind", groupId, kind });
  };

  const unshareGroup = (groupId: string) => {
    setShares((current) => {
      const next = { ...current };
      delete next[groupId];
      return next;
    });
    setKinds((current) => {
      const next = { ...current };
      delete next[groupId];
      return next;
    });
    setSeriesOrders((current) => {
      const next = { ...current };
      delete next[groupId];
      return next;
    });
    send({ type: "unshareGroup", groupId });
    setLinkOnly((current) => {
      const next = new Set(current);
      next.delete(groupId);
      return next;
    });
    setSharingEntries((current) => {
      const next = new Set(current);
      next.delete(groupId);
      return next;
    });
    setSharingSources((current) => {
      const next = new Set(current);
      next.delete(groupId);
      return next;
    });
    setSharingOwnTitles((current) => {
      const next = new Set(current);
      next.delete(groupId);
      return next;
    });
  };

  const setShareEntries = (groupId: string, on: boolean) => {
    setSharingEntries((current) => {
      const next = new Set(current);
      if (on) next.add(groupId);
      else next.delete(groupId);
      return next;
    });
    send({ type: "setShareEntries", groupId, on });
  };

  const setShareSources = (groupId: string, on: boolean) => {
    setSharingSources((current) => {
      const next = new Set(current);
      if (on) next.add(groupId);
      else next.delete(groupId);
      return next;
    });
    send({ type: "setShareSources", groupId, on });
  };

  const setShareOwnTitles = (groupId: string, on: boolean) => {
    setSharingOwnTitles((current) => {
      const next = new Set(current);
      if (on) next.add(groupId);
      else next.delete(groupId);
      return next;
    });
    send({ type: "setShareOwnTitles", groupId, on });
  };

  const setShareListed = (groupId: string, on: boolean) => {
    setLinkOnly((current) => {
      const next = new Set(current);
      if (on) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
    send({ type: "setShareListed", groupId, on });
  };

  const renameGroup = (groupId: string, name: string) => {
    setGroups((current) => ({ ...current, [groupId]: name }));
    setLibrary((items) =>
      items.map((item) => (inGroup(item, groupId) ? touch(item) : item)),
    );
    send({ type: "renameGroup", groupId, name });
  };

  const describeGroup = (groupId: string, description: string) => {
    setDescriptions((current) => {
      const next = { ...current };
      if (description) next[groupId] = description;
      else delete next[groupId];
      return next;
    });
    send({ type: "setGroupDescription", groupId, description });
  };

  const dismissSuggestion = (itemId: string) => {
    setDismissed((current) => new Set(current).add(itemId));
    send({ type: "updateItem", itemId, suggestionDismissed: true });
  };

  // A view choice, not an edit, so the title keeps its place elsewhere.
  const setPinned = (itemId: string, pinned: boolean) => {
    const full = library.filter((item) => item.pinnedAt).length >= MAX_PINS;
    if (pinned && full) {
      show({
        variant: "info",
        title: `You can pin ${MAX_PINS} titles`,
        description: "Unpin one to make room.",
      });
      return;
    }
    setLibrary((items) =>
      items.map((item) =>
        item.id === itemId
          ? { ...item, pinnedAt: pinned ? Date.now() : undefined }
          : item,
      ),
    );
    send({ type: "updateItem", itemId, pinned });
  };

  // The newest one, for the toast's Undo, which is pressed later.
  const pin = useRef(setPinned);
  useEffect(() => {
    pin.current = setPinned;
  });
  const repin = (itemIds: string[]) =>
    itemIds.forEach((id) => pin.current(id, true));

  const toggleSort = (itemId: string) => {
    const next = !newestFirst.has(itemId);
    setNewestFirst((current) => {
      const copy = new Set(current);
      if (next) copy.add(itemId);
      else copy.delete(itemId);
      return copy;
    });
    send({ type: "updateItem", itemId, newestFirst: next });
  };

  return (
    <LibraryContext
      value={{
        library,
        saveError: error,
        dismissSaveError: dismissError,
        findInLibrary,
        addItem,
        addCustom,
        addEntry,
        addMovie,
        setPinned,
        repin,
        moveEntry,
        renameEntry,
        setShort,
        setPosition,
        setEntryNote,
        setEntryLink,
        setEntryTag,
        removeEntry,
        insertEntry,
        restoreDeleted,
        showAllChapters,
        setNotes,
        setSource,
        setLink,
        updateDetails,
        renameTitle,
        showPoster,
        removeItems,
        groups,
        createGroup,
        orders,
        reorderGroup,
        setGroupRanked,
        addToGroup,
        reload: refresh,
        removeFromGroup,
        renameGroup,
        dissolveGroup,
        shares,
        imports,
        kinds,
        seriesOrders,
        updatable,
        orderDiffers,
        follows,
        unlisted,
        descriptions,
        describeGroup,
        sharingEntries,
        sharingSources,
        setShareSources,
        sharingOwnTitles,
        setShareOwnTitles,
        setShareEntries,
        linkOnly,
        setShareListed,
        held,
        sharingBlocked,
        isAdmin,
        relinkable,
        sourceGone,
        followers,
        hearts,
        shareGroup,
        setShareKind,
        setShareOrder,
        unshareGroup,
        setTag,
        dismissedSuggestions,
        dismissSuggestion,
        newestFirst,
        toggleSort,
        toggleWatched,
        setWatched,
        setSkipped,
        setTitleSkipped,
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
