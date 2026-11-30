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
  watched: boolean; // means "read" for comics and novels
  watchedAt?: string;
}

export interface MediaItem {
  id: string;
  type: MediaType;
  title: string;
  year?: number; // may be unknown for your own titles
  custom?: boolean; // added by hand, not from search
  groupId?: string; // titles that belong together
  tag?: string; // "Live action", "Fan-made" and so on
  updatedAt?: number; // last change, in ms; the sidebar sorts by it
  progressAt?: number; // last time something was marked watched or read
  posterUrl?: string; // chosen, uploaded or from the source; else a placeholder
  ownPoster?: boolean; // the user chose it, so it can be reset
  sourceId?: string; // which search result this came from
  rating?: number;
  notes?: string;
  entries: Entry[]; // already in release order
}

export interface SearchResult {
  id: string;
  type: MediaType;
  title: string;
  year?: number;
  posterUrl?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  image?: string; // avatar, for example from Google
  provider?: "credentials" | "google";
}
