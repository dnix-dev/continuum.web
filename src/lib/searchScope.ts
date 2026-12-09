import { BUILT_IN } from "./mediaTypes";
import type { BuiltInType } from "@/types/media";

// What a search looks through, chosen before typing. It decides which sources
// are asked.
export const SEARCH_SCOPES = [
  { value: "all", label: "All" },
  { value: "watch", label: "Watch" },
  { value: "read", label: "Read" },
] as const;

// The types each scope searches, from the one table of types.
const WATCH_TYPES: BuiltInType[] = ["series", "movie", "anime"];
const READ_TYPES: BuiltInType[] = ["manga", "manhwa", "manhua", "novel"];

/** A type's name in running text: lower case, except TV. */
const wordOf = (type: BuiltInType) =>
  BUILT_IN[type].label.toLowerCase().replace(/^tv /, "TV ");

/** "A, B or C" from the types' own names. */
const listOf = (types: BuiltInType[]) => {
  const labels = types.map((type) => wordOf(type));
  const last = labels.pop();
  return labels.length ? `${labels.join(", ")} or ${last}` : (last ?? "");
};

/** What can be typed in each, for the box's hint and the empty screen. */
export const SCOPE_HINTS = {
  all: {
    // Both kinds at once, so it says so rather than listing every type.
    box: "Find something to watch or read",
    kinds: `a ${listOf([...WATCH_TYPES, ...READ_TYPES])}`,
  },
  watch: {
    box: `Find ${WATCH_TYPES.map((type) => wordOf(type)).join(", ")}`,
    kinds: `a ${listOf(WATCH_TYPES)}`,
  },
  read: {
    box: `Find ${READ_TYPES.map((type) => wordOf(type)).join(", ")}`,
    kinds: `a ${listOf(READ_TYPES)}`,
  },
};

export type SearchScope = (typeof SEARCH_SCOPES)[number]["value"];

// The tabs above the results: the three scopes, and Group, which looks for
// shared groups instead of asking the sources.
export const SEARCH_TABS = [
  ...SEARCH_SCOPES,
  { value: "group", label: "Group" },
] as const;

export type SearchTab = (typeof SEARCH_TABS)[number]["value"];

export const parseTab = (value: unknown): SearchTab =>
  SEARCH_TABS.find((tab) => tab.value === value)?.value ?? "all";

/** The title scope a tab searches. Group asks no sources, so it is "all". */
export const titleScopeOf = (tab: SearchTab): SearchScope =>
  tab === "group" ? "all" : tab;

/** Anything unrecognised means everything. */
export const parseScope = (value: unknown): SearchScope =>
  SEARCH_SCOPES.find((scope) => scope.value === value)?.value ?? "all";
