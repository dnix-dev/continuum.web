// A plain description for a group, written from what is in it. No AI, no
// network: the same titles and the same try always give the same words.
import { typeLabel } from "@/lib/mediaTypes";
import type { MediaType } from "@/types/media";

export type BlurbTitle = { title: string; type: MediaType; year?: number };

export const BLURB_MAX = 500;

/**
 * What the order of a group's titles means: a shared series' release, story
 * timeline or own order; a ranking; or simply arranged by hand.
 */
export type BlurbOrder =
  "release" | "timeline" | "custom" | "ranked" | "arranged";

/** For an AI: what the order is. For our own words: how to say it. */
const ORDERS: Record<BlurbOrder, { ask: string; says: string }> = {
  release: {
    ask: "It is a series in release order.",
    says: "in release order",
  },
  timeline: {
    ask: "It is a series in the order of the story’s timeline, not of release.",
    says: "in story timeline order",
  },
  custom: {
    ask: "It is a series in my own suggested order.",
    says: "in my suggested order",
  },
  ranked: { ask: "It is ranked, best first.", says: "ranked best first" },
  arranged: {
    ask: "I arranged the titles in the order to go through them.",
    says: "in the order to go through them",
  },
};

/** "A, B and C". */
function list(items: string[]) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** "3 anime, 2 movies and 1 manhwa", most first. */
function mixOf(titles: BlurbTitle[]) {
  const counts = new Map<MediaType, number>();
  for (const one of titles)
    counts.set(one.type, (counts.get(one.type) ?? 0) + 1);
  const parts = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([type, count]) => {
      // "anime", but "TV series" keeps its capitals.
      const named = typeLabel(type);
      const label = /^[A-Z]{2}/.test(named)
        ? named.replace(
            /^(\S+)(.*)$/,
            (_, first, rest) => first + rest.toLowerCase(),
          )
        : named.toLowerCase();
      // "anime" stays as it is; the rest take an s.
      const plural =
        count === 1 || /(anime|manga|manhwa|manhua|series)$/.test(label)
          ? label
          : `${label}s`;
      return `${count} ${plural}`;
    });
  return { text: list(parts), kinds: counts.size };
}

/** A few of the titles, a different few on each try. */
function picks(titles: BlurbTitle[], attempt: number) {
  const count = Math.min(3, titles.length);
  const start = titles.length > count ? (attempt * count) % titles.length : 0;
  return Array.from(
    { length: count },
    (_, at) => titles[(start + at) % titles.length].title,
  );
}

/** "from 2012 to 2024", when the years are known and apart. */
function span(titles: BlurbTitle[]) {
  const years = titles
    .map((one) => one.year)
    .filter((year): year is number => Boolean(year));
  if (years.length < 2) return "";
  const low = Math.min(...years);
  const high = Math.max(...years);
  return low === high ? "" : `from ${low} to ${high}`;
}

/** Descriptions of a group whose order matters: they begin where it does. */
function inOrder(named: string, titles: BlurbTitle[], says: string): string[] {
  const { text: mix } = mixOf(titles);
  const first = titles[0].title;
  const last = titles[titles.length - 1].title;
  const next = list(titles.slice(0, 3).map((one) => one.title));
  return [
    `${mix}, ${says}. Start with ${first}.`,
    `From ${first} to ${last}, ${says}.`,
    `${named ? `${named}: ` : ""}${titles.length} titles ${says}, beginning with ${next}.`,
  ];
}

/**
 * The words to give any AI to have it write the description: what to write,
 * how, and the group's name and titles (the first thirty, so it stays short).
 */
export function aiRequest(
  name: string,
  titles: BlurbTitle[],
  order?: BlurbOrder,
): string {
  const lines = titles
    .slice(0, 30)
    .map(
      (one, at) =>
        `${order ? `${at + 1}. ` : ""}${one.title} (${typeLabel(one.type)}${one.year ? `, ${one.year}` : ""})`,
    )
    .join("; ");
  return [
    "Write a friendly description of two or three short sentences, under 350 characters,",
    "for a list of titles I am sharing with friends.",
    "No quotation marks, hashtags, emojis or lists. Reply with the description only.",
    order
      ? `${ORDERS[order].ask} The titles are numbered in that order; keep to it and mention it.`
      : "",
    name.trim() ? `List name: ${name.trim()}.` : "",
    `Titles: ${lines}.`,
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * A description for the group. `attempt` picks the wording and the titles
 * named, so asking again gives another version.
 */
export function suggestDescription(
  name: string,
  titles: BlurbTitle[],
  attempt = 0,
  order?: BlurbOrder,
): string {
  const named = name.trim();
  if (!titles.length) {
    return named ? `${named}: a group I'm putting together.` : "";
  }
  const total = titles.length;
  if (order && total > 1) {
    const ordered = inOrder(named, titles, ORDERS[order].says);
    return ordered[attempt % ordered.length].slice(0, BLURB_MAX);
  }
  const { text: mix, kinds } = mixOf(titles);
  const chosen = picks(titles, attempt);
  // "A, B, C and more" when there are others; "A, B and C" when that is all.
  const some =
    total > chosen.length ? `${chosen.join(", ")} and more` : list(chosen);
  const years = span(titles);
  const noun = total === 1 ? "title" : "titles";

  const versions = [
    `A mix of ${mix}, including ${some}.`,
    kinds === 1
      ? `${total} ${noun} worth your time, starting with ${some}.`
      : `${total} ${noun} across ${kinds} kinds: ${mix}. Start with ${some}.`,
    years
      ? `${named ? `${named}: ` : ""}${mix}, ${years}. Think ${some}.`
      : `${named ? `${named}: ` : ""}${mix}. Think ${some}.`,
    `If you like ${some}, this group has ${total === 1 ? "it" : `${total} ${noun}`} for you: ${mix}${years ? `, ${years}` : ""}.`,
  ];
  return versions[attempt % versions.length].slice(0, BLURB_MAX);
}
