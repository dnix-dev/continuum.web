import type { CustomMediaInput } from "@/lib/customMedia";
import type { ItemSource } from "@/lib/sources";
import type { Groups } from "@/lib/group";
import type { GroupKind } from "@/lib/listOrder";
import type { Entry, MediaItem } from "@/types/media";

/** Everything the library screen needs, as loaded from the server. */
export interface LibraryData {
  items: MediaItem[];
  groups: Groups;
  /** Titles whose grouped list shows newest first. */
  newestFirst: string[];
  /** Titles whose group suggestion was turned down. */
  dismissed: string[];
  /** Link token of each shared group, by group id. Only the owner sees these. */
  shares: Record<string, string>;
  /** Times each shared group was imported, by group id. For the owner. */
  imports: Record<string, number>;
  /** Copies still following each shared group, by group id. A number only. */
  followers: Record<string, number>;
  /** Imported groups whose source is still shared. */
  updatable: string[];
  /** Unlinked groups whose creator can be followed again. */
  relinkable: string[];
  /** Groups copied from a live link, followed or not: whose, and its titles. */
  /** Groups that would not be listed to others: the one listed instead. */
  unlisted: Record<string, { token: string; creator: string; mine: boolean }>;
  /** Shared groups whose followers get the entries typed in by hand. */
  sharingEntries: string[];
  /** Shared groups kept out of search and presets: reached by link only. */
  linkOnly: string[];
  /** Shared groups that may not be listed, and why, by group id. */
  held: Record<string, "words" | "reported">;
  /** A moderator has stopped this account sharing. */
  sharingBlocked: boolean;
  /** Shows the way to /admin; the page checks for itself. */
  isAdmin: boolean;
  /** Each list's order (title ids) and whether it is ranked, by group id. */
  lists: Record<string, { ranked: boolean; order: string[] }>;
  /** Tours this account has finished, and tours an admin has switched off. */
  tours: { done: string[]; off: string[] };
  /**
   * What each group's creator says about it, by group id. A copy that still
   * follows its creator shows theirs; any other shows its own.
   */
  descriptions: Record<string, string>;
  follows: Record<
    string,
    {
      token: string;
      creator: string;
      picture?: { src: string };
      titles: string[];
    }
  >;
}

export type WatchedState = Pick<
  Entry,
  "id" | "watched" | "watchedAt" | "position" | "positionAt"
>;

/** One change to a library. The browser sends it; the server checks it. */
export type LibraryOp =
  | {
      type: "addFromSearch";
      itemId: string;
      resultId: string;
      /** Comics and novels: the chapter total the user confirmed. */
      chapters?: number;
    }
  | { type: "addCustom"; itemId: string; input: CustomMediaInput }
  | {
      type: "setWatched";
      itemId: string;
      entries: WatchedState[];
      progressAt: number | null;
    }
  | { type: "setShareEntries"; groupId: string; on: boolean }
  | { type: "setShareListed"; groupId: string; on: boolean }
  | {
      type: "addEntry";
      itemId: string;
      entryId: string;
      season?: number;
      number: number;
      title: string;
    }
  | {
      type: "addMovie";
      itemId: string;
      entryId: string;
      title: string;
      year?: string;
      /** The full release date (YYYY-MM-DD), when the source gives one. */
      date?: string;
      isShort?: boolean;
      isSpecial?: boolean;
      tmdbId?: number;
      runtime?: number;
      /** Added from the source's list, so it counts as in the original list. */
      fromSource?: boolean;
    }
  | { type: "moveEntry"; itemId: string; entryId: string; targetId: string }
  | { type: "renameEntry"; itemId: string; entryId: string; title: string }
  | { type: "setShort"; itemId: string; entryId: string; isShort: boolean }
  /** `null` clears it. */
  | {
      type: "setPosition";
      itemId: string;
      entryId: string;
      position: number | null;
    }
  | { type: "setEntryNote"; itemId: string; entryId: string; note: string }
  | { type: "setEntryTag"; itemId: string; entryId: string; tag: string }
  | { type: "removeEntry"; itemId: string; entryId: string }
  | { type: "restoreEntry"; itemId: string; entry: Entry; index: number }
  /** Brings back source entries you deleted, by their catalog ids. */
  | { type: "restoreHidden"; itemId: string; entryIds: string[] }
  | {
      type: "updateItem";
      itemId: string;
      /** `null` clears a value; a missing field is left alone. */
      notes?: string | null;
      tag?: string | null;
      /** Where it is watched or read; `null` clears all three parts. */
      source?: ItemSource | null;
      title?: string;
      year?: number | null;
      newestFirst?: boolean;
      suggestionDismissed?: boolean;
    }
  | { type: "removeItems"; itemIds: string[] }
  | {
      type: "createGroup";
      groupId: string;
      name: string;
      itemIds: string[];
      /** A list keeps the titles in the order given. Left out: a group. */
      kind?: GroupKind;
      ranked?: boolean;
    }
  | { type: "addToGroup"; groupId: string; itemIds: string[] }
  | { type: "removeFromGroup"; groupId: string; itemIds: string[] }
  | { type: "renameGroup"; groupId: string; name: string }
  /** Turns a group into a list or back; `ranked` is for a list. */
  | { type: "setGroupKind"; groupId: string; kind: GroupKind; ranked?: boolean }
  /** Moves the named titles to the front of the list, in this order. */
  | { type: "reorderGroup"; groupId: string; itemIds: string[] }
  | { type: "setGroupDescription"; groupId: string; description: string }
  | { type: "shareGroup"; groupId: string }
  | { type: "unshareGroup"; groupId: string };

export type SaveResult =
  /** `item` is returned when the server built it (adding from search). */
  | { ok: true; item?: MediaItem; shareToken?: string }
  | { ok: false; reason: "signed-out" | "failed" };
