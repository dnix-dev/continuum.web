import { isMovieType } from "@/lib/entries";
import type { Groups } from "@/lib/group";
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
export function searchLibrary(
  library: MediaItem[],
  groups: Groups,
  query: string,
) {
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
