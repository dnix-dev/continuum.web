import { typeLabel } from "@/lib/mediaTypes";
import type { MediaType } from "@/types/media";

export type KindCount = { type: MediaType; count: number };

// Words that do not take an "s" in the plural.
const SAME_IN_PLURAL = /(anime|manga|manhwa|manhua|series)$/i;

/** Each kind with its count and word ("3", "movies"), most first. */
export function kindParts(kinds: KindCount[]) {
  return [...kinds]
    .sort((a, b) => b.count - a.count || a.type.localeCompare(b.type))
    .map(({ type, count }) => {
      const label = typeLabel(type).toLowerCase().replace(/^tv /, "TV ");
      const word =
        count === 1 || SAME_IN_PLURAL.test(label) ? label : `${label}s`;
      return { type, count, word };
    });
}

/** "1 manga · 1 anime · 3 movies": each kind with its count, most first. */
export function kindsLine(kinds: KindCount[]): string {
  return kindParts(kinds)
    .map(({ count, word }) => `${count} ${word}`)
    .join(" · ");
}
