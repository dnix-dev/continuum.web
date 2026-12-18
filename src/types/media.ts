import type { ItemLink, ItemSource } from "@/lib/sources";
export type BuiltInType =
  | "series"
  | "movie"
  | "collection"
  | "anime"
  | "manga"
  | "manhwa"
  | "manhua"
  | "novel";

export type TypeAction = "watch" | "read" | "listen" | "complete";

/** A built-in type, or the user's own (see `lib/mediaTypes`). */
export type MediaType = BuiltInType | `custom:${TypeAction}:${string}`;

export interface Entry {
  id: string;
  title: string;
  season?: number; // TV and anime
  number?: number; // episode, chapter, or order in a collection
  releaseDate?: string; // ISO date; unknown for chapters
  isShort?: boolean; // a short film; films only
  isSpecial?: boolean; // a special, set when typed in; films only
  tmdbId?: number; // the film on TMDB, when known; films only
  runtime?: number; // minutes; films only
  position?: number; // minutes in, while unwatched; films only
  positionAt?: string; // when that was set
  note?: string;
  tag?: string; // a collection's films only, such as Original or OVA
  link?: ItemLink; // a collection film's own link; none until one is saved
  addedAt?: string; // when a film was added to a collection; none if it was there from the start
  /** Listed by the online source (an episode or chapter the source has). */
  fromSource?: boolean;
  watched: boolean; // means "read" for comics and novels
  /** Passed over: counts as finished, never as watched. Never both. */
  skipped?: boolean;
  watchedAt?: string;
}

/** What a search knows about a film being added. */
export type FilmDetails = Pick<
  Entry,
  "isShort" | "isSpecial" | "tmdbId" | "runtime" | "releaseDate"
> & {
  /** From the source's own list (Check for new films), not picked by hand. */
  fromSource?: boolean;
};

export interface MediaItem {
  id: string;
  type: MediaType;
  title: string;
  year?: number; // may be unknown for your own titles
  custom?: boolean; // added by hand, not from search
  groupId?: string; // the first group the title is in
  groupIds?: string[]; // every group the title is in
  tag?: string; // "Live action", "Fan-made" and so on
  source?: ItemSource; // where it is watched or read: a reminder, private
  link?: ItemLink; // a link of its own, the one thing a shared group passes on
  addedAt?: number; // when it was added to the library, in ms
  updatedAt?: number; // last change, in ms; the sidebar sorts by it
  newEntriesAt?: number; // when a film was last added to a collection, in ms
  pinnedAt?: number; // when it was pinned to the dashboard, in ms
  progressAt?: number; // last time something was marked watched or read
  posterUrl?: string; // chosen, uploaded or from the source; else a placeholder
  ownPoster?: boolean; // the user chose it, so it can be reset
  sourceId?: string; // which search result this came from
  rating?: number;
  notes?: string;
  entries: Entry[]; // already in release order
  /** The whole title is passed over; its progress is kept. */
  skipped?: boolean;
  /** TMDB ids of films you removed from a collection, so a check can offer them back. */
  removedFilms?: number[];
}

export interface SearchResult {
  id: string;
  type: MediaType;
  title: string;
  year?: number;
  posterUrl?: string;
  /** To tell results apart; not stored. */
  overview?: string;
  genres?: string[];
  rating?: number; // out of 10
}

export interface User {
  id: string;
  name: string;
  email: string;
  image?: string; // avatar, for example from Google
  provider?: "credentials" | "google";
  joinedAt?: number; // when the account was made, in ms
}
