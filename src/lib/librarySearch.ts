import { isMovieType } from "@/lib/entries";
import type { Groups } from "@/lib/group";
import { closeWords, splitYear } from "@/lib/titleMatch";
import type { MediaItem } from "@/types/media";

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/**
 * The first film in a movie list whose name contains the words, unless it only
 * repeats the title's own. Episodes and chapters aren't searched.
 */
export function matchingRelease(item: MediaItem, query: string) {
  const term = plain(query.trim());
  if (!term || !isMovieType(item.type)) return undefined;
  return item.entries.find(
    (entry) => entry.title !== item.title && plain(entry.title).includes(term),
  )?.title;
}

/**
 * Your titles whose name, group name, note or film contains the words. No
 * requests.
 */
function exactMatches(library: MediaItem[], groups: Groups, query: string) {
  const term = plain(query.trim());
  if (!term) return [];
  return library.filter(
    (item) =>
      [
        item.title,
        item.groupId ? groups[item.groupId] : "",
        item.notes ?? "",
      ].some((text) => plain(text).includes(term)) ||
      matchingRelease(item, query) !== undefined,
  );
}

function withClose(library: MediaItem[], groups: Groups, query: string) {
  const exact = exactMatches(library, groups, query);
  if (!query.trim()) return exact;
  const found = new Set(exact);
  const close = library.filter(
    (item) =>
      !found.has(item) &&
      [item.title, item.groupId ? groups[item.groupId] : ""].some(
        (text) => text && closeWords(query, text),
      ),
  );
  return [...exact, ...close];
}

/**
 * Your titles that contain the words, then those that nearly do: a letter
 * missing or wrong in a word of the title or group name ("dinsaur" finds "The
 * Good Dinosaur"). A year after the words ("good dinosaur 2015") keeps the
 * titles from that year, unless none are. No requests.
 */
export function searchLibrary(
  library: MediaItem[],
  groups: Groups,
  query: string,
) {
  const typed = withClose(library, groups, query);
  const dated = splitYear(query);
  // A year that is part of a name ("Blade Runner 2049") is found as typed.
  if (!dated || typed.length) return typed;
  const named = withClose(library, groups, dated.words);
  const thatYear = named.filter((item) => item.year === dated.year);
  return thatYear.length ? thatYear : named;
}
