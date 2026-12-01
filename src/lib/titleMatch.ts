// How closely a title matches what was typed, and what else to try when a word
// is misspelled.

/** Case, accents, spaces and punctuation don't count. */
export const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "");

/** Edits needed, counting two swapped letters as one. */
function distance(a: string, b: string) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) rows[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1] ? 0 : 1;
      rows[i][j] = Math.min(
        rows[i - 1][j] + 1,
        rows[i][j - 1] + 1,
        rows[i - 1][j - 1] + same,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
      }
    }
  }
  return rows[a.length][b.length];
}

/** 1 is identical, 0 shares nothing. */
export function similarity(query: string, title: string) {
  const [a, b] = [plain(query), plain(title)];
  const longest = Math.max(a.length, b.length);
  return longest ? 1 - distance(a, b) / longest : 0;
}

/** Near enough to be what was meant, typos and all. */
export const CLOSE = 0.75;

/** Whether the typed words are found as they are, or nearly. */
export const looksFound = (query: string, title: string) =>
  plain(title).includes(plain(query)) || similarity(query, title) >= 0.85;

/** "obsession 2026" means Obsession, from 2026. */
export function splitYear(query: string) {
  const match = /^(.*\S)\s+\(?(18[89]\d|19\d\d|20\d\d)\)?$/.exec(query.trim());
  return match ? { words: match[1], year: Number(match[2]) } : undefined;
}

/**
 * Two or three words written as one, in case the title has no space there.
 * Longer searches aren't a split word.
 */
export function joinedWords(query: string) {
  const words = query.trim().split(/\s+/);
  return words.length === 2 || words.length === 3 ? words.join("") : undefined;
}

const MAX_TRIES = 5;

/**
 * Shorter or tidied searches likely to find a misspelled title: a doubled
 * letter undone, the words that may be right on their own, and the start of
 * long ones.
 */
export function spellingTries(query: string) {
  const words = query.trim().toLowerCase().split(/\s+/);
  const tries: string[] = [];
  for (const match of query.toLowerCase().matchAll(/(\p{L})(?=\1)/gu)) {
    tries.push(
      query.toLowerCase().slice(0, match.index) +
        query.toLowerCase().slice(match.index + 1),
    );
  }
  if (words.length > 1) {
    // The last words first: they tend to narrow it most.
    tries.push(...words.toReversed().filter((word) => word.length >= 3));
  }
  for (const word of words) {
    if (word.length >= 6) tries.push(word.slice(0, Math.ceil(word.length / 2)));
  }
  return [...new Set(tries)]
    .filter((one) => one !== query.trim().toLowerCase())
    .slice(0, MAX_TRIES);
}
