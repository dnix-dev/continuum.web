import { createContext, useContext } from "react";
import type { Entry, FilmDetails } from "@/types/media";

export interface EntryEditing {
  /** The title these entries belong to. */
  itemId: string;
  /** The title comes from an online source, so its films can be marked as from it. */
  sourced: boolean;
  /** Entries already in the title, used to stop duplicates. */
  all: Entry[];
  rename: (entry: Entry, title: string) => void;
  remove: (entry: Entry) => void;
  /** The whole title is skipped: nothing is marked until it is unskipped. */
  titleSkipped: boolean;
  unskipTitle: () => void;
  /** Passes over an entry, or takes that back. */
  skip: (entry: Entry, skipped: boolean) => void;
  /** Moves an entry to where `targetId` is now. */
  move: (entryId: string, targetId: string) => void;
  add: (season: number | undefined, number: number, title: string) => void;
  addMovie: (title: string, year?: string, film?: FilmDetails) => void;
  setShort: (entry: Entry, isShort: boolean) => void;
  setPosition: (entry: Entry, position?: number) => void;
  setNote: (entry: Entry, note: string) => void;
  setTag: (entry: Entry, tag: string) => void;
  /** Picking entries to delete, while it is on: the picked ids and toggling one. */
  selection?: {
    picked: string[];
    /** How many entries the title has, and their plural noun. */
    total: number;
    noun: string;
    toggle: (entryId: string) => void;
    selectAll: () => void;
    /** Picks these entries, or lets them go, such as a season's or a range's. */
    setMany: (entryIds: string[], picked: boolean) => void;
    cancel: () => void;
    remove: () => void;
    /** Picked entries can be skipped or unskipped too. */
    skip?: {
      toSkip: number;
      toUnskip: number;
      /** Which ones a skip would pass over, in words. */
      summary: string;
      run: (skipped: boolean) => void;
    };
  };
  /** How grouped lists are shown. The stored order doesn't change. */
  newestFirst: boolean;
  toggleSort: () => void;
}

/** Provided by the Media view around its lists. */
export const EntryEditingContext = createContext<EntryEditing | null>(null);

export const useEntryEditing = () => useContext(EntryEditingContext);
