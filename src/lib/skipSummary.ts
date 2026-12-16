import { entryParts, progressWords, unitName } from "@/lib/entries";
import type { Entry, MediaType } from "@/types/media";

/**
 * What a skip will pass over, for its confirmation: "Chapters 10 to 198 will
 * be marked as skipped." `all` is the title's entries in order.
 */
export function skipSummary(type: MediaType, all: Entry[], skipping: Entry[]) {
  const count = skipping.length;
  const unit = unitName(type, count);
  const films = type === "collection" || type === "movie";
  if (films || !count) {
    return `${count} ${unit} you haven't ${progressWords(type).done} will be marked as skipped.`;
  }

  const first = skipping[0];
  const last = skipping[count - 1];
  const seasons = new Set(all.map((entry) => entry.season ?? 1)).size > 1;
  // Across seasons the numbers start again, so both ends name their season.
  const name = (entry: Entry) =>
    seasons || entry.number === undefined
      ? entryParts(type, entry).code
      : String(entry.number);
  const Unit = unit.charAt(0).toUpperCase() + unit.slice(1);
  if (count === 1) return `${Unit} ${name(first)} will be marked as skipped.`;

  const inARow = all.indexOf(last) - all.indexOf(first) === count - 1;
  return inARow
    ? `${Unit} ${name(first)} to ${name(last)} will be marked as skipped (${count} in all).`
    : `${count} ${unit} between ${name(first)} and ${name(last)} will be marked as skipped.`;
}
