// Among shared groups: which began as a copy of someone else's, and which
// only repeat another's titles.

export interface SharedEntry {
  token: string;
  userId: string;
  /** The sharer's name. */
  creator: string;
  sharedAt: number;
  /** Reached by its link alone, so it is never listed. */
  linkOnly?: boolean;
  /** Why it may not be listed, whatever its owner chose. */
  held?: "words" | "reported";
  /** The link it was imported from, if it was. */
  from?: string;
  /** The titles it holds: from search by id, typed in by key when passed on. */
  titles: string[];
  /** What the creator says it is. */
  kind?: "series" | "recommendations";
}

/**
 * The first shared group in the chain of imports behind this one, if it is
 * another person's and still shared.
 */
export function basedOn(
  entry: SharedEntry,
  all: Map<string, SharedEntry>,
): SharedEntry | undefined {
  const chain = new Map([[entry.token, entry]]);
  let origin = entry;
  while (origin.from) {
    const before = all.get(origin.from);
    if (!before) break;
    if (chain.has(before.token)) {
      // Each follows the other: the one shared first is the original.
      origin = [...chain.values()].reduce((a, b) =>
        b.sharedAt < a.sharedAt ? b : a,
      );
      break;
    }
    chain.set(before.token, before);
    origin = before;
  }
  return origin.userId === entry.userId ? undefined : origin;
}

/** Every link to leave out of search and presets. */
export function unlistedTokens(all: Map<string, SharedEntry>): string[] {
  const out = repeats(all);
  for (const entry of all.values()) {
    if (entry.linkOnly) out.add(entry.token);
  }
  return [...out];
}

const titleKey = (entry: SharedEntry) =>
  [...new Set(entry.titles)].sort().join("\n");

/**
 * The links to leave out of lists: of the groups holding the very same titles
 * only one shows, an original before a copy, then the one shared first.
 */
export function repeats(all: Map<string, SharedEntry>): Set<string> {
  // One only reached by its link neither shows nor stands in another's way.
  const ranked = [...all.values()]
    .filter((entry) => !entry.linkOnly)
    .sort(
      (a, b) =>
        Number(Boolean(basedOn(a, all))) - Number(Boolean(basedOn(b, all))) ||
        a.sharedAt - b.sharedAt,
    );
  const shown = new Set<string>();
  const hidden = new Set<string>();
  for (const entry of ranked) {
    if (entry.titles.length === 0) continue;
    const key = titleKey(entry);
    if (shown.has(key)) hidden.add(entry.token);
    else shown.add(key);
  }
  return hidden;
}

/**
 * The group listed in place of this one, which has the same titles. `entry` may
 * be a group not shared yet: what would happen if it were.
 */
export function listedInstead(
  entry: SharedEntry,
  all: Map<string, SharedEntry>,
): SharedEntry | undefined {
  const withIt = new Map(all).set(entry.token, entry);
  const hidden = repeats(withIt);
  if (!hidden.has(entry.token)) return undefined;
  const key = titleKey(entry);
  return [...withIt.values()].find(
    (other) => !hidden.has(other.token) && titleKey(other) === key,
  );
}
