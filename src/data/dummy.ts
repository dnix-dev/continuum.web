import { isReadType } from "@/lib/entries";
import type { Entry, MediaItem, SearchResult, User } from "@/types/media";

type Episode = [title: string, releaseDate: string];

/** Builds episodes season by season, marking the first `watched` as seen. */
function episodes(
  prefix: string,
  seasons: Episode[][],
  watched: number,
): Entry[] {
  let index = 0;
  return seasons.flatMap((season, s) =>
    season.map(([title, releaseDate], e) => ({
      id: `${prefix}-s${s + 1}e${e + 1}`,
      title,
      season: s + 1,
      number: e + 1,
      releaseDate,
      watched: index++ < watched,
    })),
  );
}

function releases(prefix: string, films: Episode[], watched: number): Entry[] {
  return films.map(([title, releaseDate], i) => ({
    id: `${prefix}-${i + 1}`,
    title,
    number: i + 1,
    releaseDate,
    watched: i < watched,
  }));
}

/** `count` entries named by number; manga chapters have no dates. */
function numbered(
  prefix: string,
  unit: "Episode" | "Chapter",
  count: number,
  watched: number,
  year?: number,
): Entry[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `${prefix}-${i + 1}`,
    title: `${unit} ${i + 1}`,
    number: i + 1,
    releaseDate: year
      ? new Date(Date.UTC(year, 3, 1 + i * 7)).toISOString().slice(0, 10)
      : undefined,
    watched: i < watched,
  }));
}

/** Made-up seasons of numbered episodes. */
function numberedSeasons(
  prefix: string,
  year: number,
  watched: number,
): Entry[] {
  const seasons = [0, 1].map((s) =>
    [1, 2, 3, 4, 5].map((e): Episode => [
      `Episode ${e}`,
      `${year + s}-04-0${e}`,
    ]),
  );
  return episodes(prefix, seasons, watched);
}

export const dummyLibrary: MediaItem[] = [
  {
    id: "got",
    type: "series",
    title: "Game of Thrones",
    year: 2011,
    entries: episodes(
      "got",
      [
        [
          ["Winter Is Coming", "2011-04-17"],
          ["The Kingsroad", "2011-04-24"],
          ["Lord Snow", "2011-05-01"],
          ["Cripples, Bastards, and Broken Things", "2011-05-08"],
        ],
        [
          ["The North Remembers", "2012-04-01"],
          ["The Night Lands", "2012-04-08"],
          ["What Is Dead May Never Die", "2012-04-15"],
          ["Garden of Bones", "2012-04-22"],
        ],
        [
          ["Valar Dohaeris", "2013-03-31"],
          ["Dark Wings, Dark Words", "2013-04-07"],
          ["Walk of Punishment", "2013-04-14"],
          ["And Now His Watch Is Ended", "2013-04-21"],
        ],
      ],
      6,
    ),
  },
  {
    id: "bb",
    type: "series",
    title: "Breaking Bad",
    year: 2008,
    entries: episodes(
      "bb",
      [
        [
          ["Pilot", "2008-01-20"],
          ["Cat's in the Bag...", "2008-01-27"],
          ["...And the Bag's in the River", "2008-02-10"],
          ["Cancer Man", "2008-02-17"],
        ],
        [
          ["Seven Thirty-Seven", "2009-03-08"],
          ["Grilled", "2009-03-15"],
          ["Bit by a Dead Bee", "2009-03-22"],
          ["Down", "2009-03-29"],
        ],
      ],
      8,
    ),
  },
  {
    id: "hg",
    type: "collection",
    title: "The Hunger Games",
    year: 2012,
    entries: releases(
      "hg",
      [
        ["The Hunger Games", "2012-03-23"],
        ["Catching Fire", "2013-11-22"],
        ["Mockingjay, Part 1", "2014-11-21"],
        ["Mockingjay, Part 2", "2015-11-20"],
        ["The Ballad of Songbirds & Snakes", "2023-11-17"],
      ],
      2,
    ),
  },
  {
    id: "inception",
    type: "movie",
    title: "Inception",
    year: 2010,
    entries: releases("inception", [["Inception", "2010-07-16"]], 0),
  },
  {
    // Episode lists here are shortened and made up.
    id: "aot",
    type: "anime",
    title: "Attack on Titan",
    year: 2013,
    entries: numberedSeasons("aot", 2013, 7),
  },
  {
    id: "berserk",
    type: "manga",
    title: "Berserk",
    year: 1989,
    entries: numbered("berserk", "Chapter", 12, 8),
  },
  {
    // Made-up episodes: long enough to be grouped into ranges.
    id: "one-piece",
    progressAt: Date.UTC(2026, 9, 20),
    type: "anime",
    title: "One Piece",
    year: 1999,
    entries: numbered("one-piece", "Episode", 1100, 1041, 1999),
    groupId: "group-one-piece",
  },
  {
    id: "one-piece-manga",
    progressAt: Date.UTC(2026, 9, 28),
    type: "manga",
    title: "One Piece",
    year: 1997,
    entries: numbered("one-piece-manga", "Chapter", 1120, 1089),
    groupId: "group-one-piece",
  },
  {
    id: "one-piece-films",
    progressAt: Date.UTC(2026, 9, 5),
    type: "collection",
    title: "One Piece films",
    year: 2000,
    entries: releases(
      "one-piece-films",
      [
        ["One Piece: The Movie", "2000-03-04"],
        ["One Piece Film: Z", "2012-12-15"],
        ["One Piece Film: Red", "2022-08-06"],
      ],
      1,
    ),
    groupId: "group-one-piece",
  },
  {
    // Episode list is shortened and made up.
    id: "one-piece-live",
    progressAt: Date.UTC(2026, 9, 12),
    type: "series",
    title: "One Piece",
    year: 2023,
    tag: "Live action",
    entries: numbered("one-piece-live", "Episode", 8, 4, 2023),
    groupId: "group-one-piece",
  },
  {
    // Fictional, to show a fan-made title added by hand.
    id: "one-piece-fan",
    type: "series",
    title: "Straw Hat Stories",
    tag: "Fan-made",
    custom: true,
    entries: numbered("one-piece-fan", "Episode", 3, 0),
    groupId: "group-one-piece",
  },
  {
    // Shortened list; every chapter read.
    id: "fma",
    type: "manga",
    title: "Fullmetal Alchemist",
    year: 2001,
    entries: numbered("fma", "Chapter", 12, 12),
  },
  {
    // Fictional: a long title to test truncation, with nothing watched.
    id: "lighthouse",
    type: "series",
    title: "The Extraordinary Chronicles of the Last Lighthouse Keepers",
    year: 2026,
    entries: episodes(
      "lighthouse",
      [
        [
          ["Arrival", "2026-01-09"],
          ["Low Tide", "2026-01-16"],
          ["The Lamp Room", "2026-01-23"],
          ["Fog", "2026-01-30"],
        ],
      ],
      0,
    ),
  },
];

export const dummyGroups: Record<string, string> = {
  "group-one-piece": "One Piece",
};

export const dummySearchResults: SearchResult[] = [
  { id: "s-got", type: "series", title: "Game of Thrones", year: 2011 },
  { id: "s-hotd", type: "series", title: "House of the Dragon", year: 2022 },
  { id: "s-bb", type: "series", title: "Breaking Bad", year: 2008 },
  { id: "s-bcs", type: "series", title: "Better Call Saul", year: 2015 },
  { id: "s-hg", type: "collection", title: "The Hunger Games", year: 2012 },
  { id: "s-dune", type: "collection", title: "Dune", year: 2021 },
  { id: "s-inception", type: "movie", title: "Inception", year: 2010 },
  { id: "s-arrival", type: "movie", title: "Arrival", year: 2016 },
  { id: "s-aot", type: "anime", title: "Attack on Titan", year: 2013 },
  { id: "s-op-anime", type: "anime", title: "One Piece", year: 1999 },
  { id: "one-piece-live", type: "series", title: "One Piece", year: 2023 },
  { id: "s-frieren", type: "anime", title: "Frieren", year: 2023 },
  { id: "s-berserk", type: "manga", title: "Berserk", year: 1989 },
  { id: "s-op-manga", type: "manga", title: "One Piece", year: 1997 },
  { id: "s-csm", type: "manga", title: "Chainsaw Man", year: 2018 },
  { id: "s-solo", type: "manhwa", title: "Solo Leveling", year: 2018 },
  {
    id: "s-tdg",
    type: "manhua",
    title: "Tales of Demons and Gods",
    year: 2015,
  },
  { id: "s-hobbit", type: "novel", title: "The Hobbit", year: 1937 },
  { id: "s-aot-manga", type: "manga", title: "Attack on Titan", year: 2009 },
];

/** Made-up entries for a newly added title; real ones come from the APIs. */
export function buildDummyEntries({
  id,
  type,
  title,
  year,
}: SearchResult): Entry[] {
  if (type === "movie") {
    return releases(id, [[title, `${year}-06-01`]], 0);
  }
  if (type === "collection") {
    const films = [0, 1, 2].map((i): Episode => [
      `${title}: Part ${i + 1}`,
      `${year + i}-06-01`,
    ]);
    return releases(id, films, 0);
  }
  if (type === "anime") return numbered(id, "Episode", 12, 0, year);
  if (isReadType(type)) {
    return numbered(id, "Chapter", 12, 0);
  }
  return numberedSeasons(id, year, 0);
}

export const dummyUser: User = {
  id: "u1",
  name: "Nares",
  email: "nares@example.com",
  provider: "credentials",
};
