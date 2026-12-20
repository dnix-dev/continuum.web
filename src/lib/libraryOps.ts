import type { CustomMediaInput } from "@/lib/customMedia";
import type { ItemLink, ItemSource } from "@/lib/sources";
import type { Groups } from "@/lib/group";
import type { Entry, MediaItem } from "@/types/media";

/** What a shared group is: related titles, or a list of picks to pass on. */
export type GroupKind = "series" | "recommendations";

/** How a shared series is ordered: by release, by story timeline, or free. */
export type SeriesOrder = "release" | "timeline" | "custom";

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
  /** What each shared group was said to be, by group id. For the owner. */
  kinds: Record<string, GroupKind>;
  /** How each shared series is ordered, by group id. For the owner. */
  seriesOrders: Record<string, SeriesOrder>;
  /** Hearts on each shared group, by group id; only those with any. */
  hearts: Record<string, number>;
  /** Imported groups whose source is still shared. */
  updatable: string[];
  /** Linked copies of a ranked list whose order is not the creator's. */
  orderDiffers: string[];
  /** Unlinked groups whose creator can be followed again. */
  relinkable: string[];
  /** Followed groups whose creator has stopped sharing, not yet told so. */
  sourceGone: string[];
  /** Groups copied from a live link, followed or not: whose, and its titles. */
  /** Groups that would not be listed to others: the one listed instead. */
  unlisted: Record<string, { token: string; creator: string; mine: boolean }>;
  /** Shared groups whose followers get the entries typed in by hand. */
  sharingEntries: string[];
  /** Shared groups that pass on where each title is watched or read. */
  sharingSources: string[];
  /** Shared groups that pass on the titles typed in with "Add your own". */
  sharingOwnTitles: string[];
  /** Shared groups kept out of search and presets: reached by link only. */
  linkOnly: string[];
  /** Shared groups that may not be listed, and why, by group id. */
  held: Record<string, "words" | "reported">;
  /** A moderator has stopped this account sharing. */
  sharingBlocked: boolean;
  /** Shows the way to /admin; the page checks for itself. */
  isAdmin: boolean;
  /**
   * The groups with an order of their own (title ids, as placed) or with rank
   * numbers shown, by group id. A group not here is in its usual order.
   */
  orders: Record<string, { ranked: boolean; order: string[] }>;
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
      /** Their words on the group, when they wrote any. */
      description?: string;
      titles: string[];
      /** Hearts on the creator's group, and whether the viewer gave one. */
      hearts: number;
      hearted: boolean;
      /** What the creator says it is. */
      kind?: GroupKind;
      seriesOrder?: SeriesOrder;
      /** The creator shows rank numbers, so the order is theirs. */
      ranked?: boolean;
    }
  >;
}

export type WatchedState = Pick<
  Entry,
  "id" | "watched" | "skipped" | "watchedAt" | "position" | "positionAt"
>;

/** One change to a library. The browser sends it; the server checks it. */
export type LibraryOp =
  | {
      type: "addFromSearch";
      itemId: string;
      resultId: string;
      /** Comics and novels: the chapter total the user confirmed. */
      chapters?: number;
      /** Comics and novels: the last chapter already read, if any. */
      read?: number;
    }
  /** Shows again the chapters above a total the user set too low. */
  | { type: "liftChapterLimit"; itemId: string }
  | { type: "addCustom"; itemId: string; input: CustomMediaInput }
  | {
      type: "setWatched";
      itemId: string;
      entries: WatchedState[];
      progressAt: number | null;
    }
  | { type: "setShareEntries"; groupId: string; on: boolean }
  | { type: "setShareSources"; groupId: string; on: boolean }
  | { type: "setShareOwnTitles"; groupId: string; on: boolean }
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
  | {
      type: "setEntryLink";
      itemId: string;
      entryId: string;
      link: ItemLink | null;
    }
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
      /** A link of its own; `null` clears it. */
      link?: ItemLink | null;
      title?: string;
      year?: number | null;
      newestFirst?: boolean;
      suggestionDismissed?: boolean;
      /** Passes over the whole title, or takes that back. */
      skipped?: boolean;
      /** Pins it to the dashboard, or takes it off. */
      pinned?: boolean;
    }
  | { type: "removeItems"; itemIds: string[] }
  | {
      type: "createGroup";
      groupId: string;
      name: string;
      itemIds: string[];
    }
  | { type: "addToGroup"; groupId: string; itemIds: string[] }
  | { type: "removeFromGroup"; groupId: string; itemIds: string[] }
  | { type: "renameGroup"; groupId: string; name: string }
  /** Shows or hides the rank numbers on a group's titles. */
  | { type: "setGroupRanked"; groupId: string; ranked: boolean }
  /** Moves the named titles to the front of the group, in this order. */
  | { type: "reorderGroup"; groupId: string; itemIds: string[] }
  | { type: "setGroupDescription"; groupId: string; description: string }
  | {
      type: "shareGroup";
      groupId: string;
      kind: GroupKind;
      order?: SeriesOrder;
    }
  | { type: "setShareKind"; groupId: string; kind: GroupKind }
  | { type: "setShareOrder"; groupId: string; order: SeriesOrder }
  | { type: "unshareGroup"; groupId: string };

export type SaveResult =
  /** `item` is returned when the server built it (adding from search). */
  | { ok: true; item?: MediaItem; shareToken?: string }
  | { ok: false; reason: "signed-out" | "failed" };
