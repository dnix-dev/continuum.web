// The chapters and episodes a creator typed in, offered to a follower.

export interface AddedEntry {
  season?: number;
  number: number;
  title: string;
}

const key = (entry: { season?: number; number?: number }) =>
  `${entry.season ?? ""}:${entry.number}`;

/** Theirs that the follower has no entry of the same season and number for. */
export function missingEntries<T extends AddedEntry>(
  theirs: T[],
  have: { season?: number; number?: number }[],
): T[] {
  const taken = new Set(have.map(key));
  return theirs.filter((entry) => !taken.has(key(entry)));
}

/** "Chapters 201–204, 210" or "Season 2 Episodes 3–5": runs joined up. */
export function entryRanges(noun: string, entries: AddedEntry[]): string {
  const seasons = new Map<number | undefined, number[]>();
  for (const { season, number } of entries) {
    seasons.set(season, [...(seasons.get(season) ?? []), number]);
  }
  return [...seasons]
    .sort(([a], [b]) => (a ?? 0) - (b ?? 0))
    .map(([season, numbers]) => {
      const runs: [number, number][] = [];
      for (const n of [...numbers].sort((a, b) => a - b)) {
        const run = runs.at(-1);
        if (run && n === run[1] + 1) run[1] = n;
        else runs.push([n, n]);
      }
      const list = runs
        .map(([from, to]) => (from === to ? `${from}` : `${from}–${to}`))
        .join(", ");
      const word =
        noun.charAt(0).toUpperCase() +
        noun.slice(1) +
        (numbers.length === 1 ? "" : "s");
      return `${season ? `Season ${season} ` : ""}${word} ${list}`;
    })
    .join("; ");
}

export interface AddedFilm {
  title: string;
  tmdbId?: number;
}

const words = (title: string) => title.trim().toLowerCase();

/**
 * Films have no numbers of their own, so theirs are new unless the follower has
 * the same film, by its TMDB id or by name.
 */
export function missingFilms<T extends AddedFilm>(
  theirs: T[],
  have: AddedFilm[],
): T[] {
  const ids = new Set(have.flatMap((film) => film.tmdbId ?? []));
  const names = new Set(have.map((film) => words(film.title)));
  return theirs.filter(
    (film) =>
      !(film.tmdbId && ids.has(film.tmdbId)) && !names.has(words(film.title)),
  );
}
