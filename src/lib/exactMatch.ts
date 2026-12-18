import type { SearchResult } from "@/types/media";

/**
 * Exact match for the Add page: a title is the one typed only when its whole
 * name is those words. Letter case and extra spaces are ignored; spelling,
 * accents and punctuation must be as typed, so none of the forgiving the
 * normal search does (near spellings, joined or spaced words, a year read out
 * of the words) is used.
 */
export const typedName = (text: string) =>
  text.normalize("NFC").replace(/\s+/g, " ").trim().toLowerCase();

/** Whether `title` is exactly `typed`. */
export const sameAsTyped = (typed: string, title: string) =>
  typedName(typed) !== "" && typedName(typed) === typedName(title);

/** Only the results whose title is exactly what was typed. */
export function exactOnly(typed: string, results: SearchResult[]) {
  return results.filter((result) => sameAsTyped(typed, result.title));
}
