import { createContext, useContext } from "react";
import type { Entry } from "@/types/media";

export interface EntryEditing {
  /** Entries already in the title, used to stop duplicates. */
  all: Entry[];
  rename: (entry: Entry, title: string) => void;
  remove: (entry: Entry) => void;
  /** Moves an entry to where `targetId` is now. */
  move: (entryId: string, targetId: string) => void;
  add: (season: number | undefined, number: number, title: string) => void;
  addMovie: (title: string, year?: string) => void;
  /** How grouped lists are shown. The stored order doesn't change. */
  newestFirst: boolean;
  toggleSort: () => void;
}

/** Provided by the Media view around its lists. */
export const EntryEditingContext = createContext<EntryEditing | null>(null);

export const useEntryEditing = () => useContext(EntryEditingContext);
