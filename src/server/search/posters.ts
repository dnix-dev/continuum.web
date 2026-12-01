// Pictures to choose from, asked for only when someone presses Search.
import type { PosterOption, PosterSource } from "@/lib/posters";
import { clean, getJson, safeImage } from "./http";
import { searchTmdb } from "./tmdb";

const MAX_OPTIONS = 12;
// Open Library often takes several seconds.
const BOOKS_TIMEOUT_MS = 20_000;

interface Book {
  title?: string;
  cover_i?: number;
  first_publish_year?: number;
}

export const bookCovers = (books: Book[]): PosterOption[] =>
  books.flatMap(({ title, cover_i, first_publish_year }) => {
    if (!Number.isInteger(cover_i)) return [];
    const url = `https://covers.openlibrary.org/b/id/${cover_i}-M.jpg`;
    const name = clean(title, "Untitled");
    return [
      {
        url,
        label: first_publish_year ? `${name} (${first_publish_year})` : name,
      },
    ];
  });

async function fromTmdb(query: string): Promise<PosterOption[]> {
  return (await searchTmdb(query))
    .flatMap(({ posterUrl, title, year }) => {
      const url = safeImage(posterUrl);
      return url ? [{ url, label: year ? `${title} (${year})` : title }] : [];
    })
    .slice(0, MAX_OPTIONS);
}

async function fromOpenLibrary(query: string): Promise<PosterOption[]> {
  const url =
    "https://openlibrary.org/search.json" +
    `?fields=title,cover_i,first_publish_year&limit=${MAX_OPTIONS * 2}` +
    `&q=${encodeURIComponent(query)}`;
  const ask = () => getJson<{ docs: Book[] }>(url, {}, BOOKS_TIMEOUT_MS);
  // It fails now and then, and usually answers the second time.
  const { docs } = await ask().catch(ask);
  return bookCovers(docs).slice(0, MAX_OPTIONS);
}

export async function findPosters(
  source: PosterSource,
  query: string,
): Promise<PosterOption[]> {
  if (source === "TMDB") return fromTmdb(query);
  if (source === "Open Library") return fromOpenLibrary(query);

  // Comics: covers first, then artwork. One source failing is no reason to
  // show nothing.
  const answers = await Promise.allSettled([
    fromOpenLibrary(query),
    fromTmdb(query),
  ]);
  const found = answers.flatMap((answer, i) => {
    if (answer.status === "fulfilled") {
      return answer.value.slice(0, i === 0 ? MAX_OPTIONS : 6);
    }
    console.error("Poster source failed:", (answer.reason as Error).message);
    return [];
  });
  if (answers.every((answer) => answer.status === "rejected")) {
    throw new Error("no picture source answered");
  }
  return found;
}
