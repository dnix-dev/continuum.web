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
export function distance(a: string, b: string) {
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

const wordsOf = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);

/**
 * How many slips a typed word of this length may have. Short words are exact
 * on their own ("solo" is not "soul"), but among other words the rest of the
 * title vouches for them ("god dinsaur" is "good dinosaur").
 */
const slips = (length: number, among: number) =>
  length < 3 ? 0 : length < 5 ? (among > 1 ? 1 : 0) : length < 9 ? 1 : 2;

/**
 * Whether each typed word is in the title, or nearly: a letter missing, added,
 * wrong or swapped ("dinsaur" for "dinosaur", "the good dinsaur"). Short words
 * must match exactly, and a word may be only the start of a longer one while
 * it is still being typed.
 */
export function closeWords(query: string, title: string) {
  const typed = wordsOf(query);
  const named = wordsOf(title);
  if (!typed.length) return false;
  return typed.every((word) =>
    named.some((one) => {
      if (one.includes(word)) return true;
      const allowed = slips(word.length, typed.length);
      if (!allowed) return false;
      // Against the whole word, or its start of about the same length.
      return [
        one,
        ...[-1, 0, 1].map((n) => one.slice(0, word.length + n)),
      ].some((part) => distance(word, part) <= allowed);
    }),
  );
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
/** Letter swaps tried after the usual repairs, so a slip of two letters is found. */
const MAX_SWAPS = 3;

/**
 * A vowel dropped between two consonants is a common slip ("dinsaur" for
 * "dinosaur"): the query with each vowel put back at the first such place.
 */
function missingVowel(query: string) {
  const lower = query.toLowerCase();
  const consonant = (letter: string) =>
    /[a-z]/.test(letter) && !"aeiouy".includes(letter);
  for (let i = 2; i < lower.length; i++) {
    if (
      consonant(lower[i - 1]) &&
      consonant(lower[i]) &&
      /[a-z]/.test(lower[i - 2]) &&
      // Followed by a vowel, like the "ns|a" of "dinsaur": consonant, vowel,
      // consonant, vowel is how most words run.
      "aeiouy".includes(lower[i + 1] ?? " ")
    ) {
      // The likeliest three; the rest of the tries keep their places.
      return [..."oae"].map(
        (vowel) => lower.slice(0, i) + vowel + lower.slice(i),
      );
    }
  }
  return [];
}

/**
 * Shorter or tidied searches likely to find a misspelled title: a doubled
 * letter undone, the words that may be right on their own, and the start of
 * long ones.
 */
/** A word with each pair of neighbouring letters swapped: "forzen" gives "frozen". */
function swapped(word: string) {
  const out: string[] = [];
  for (let at = 0; at < word.length - 1; at += 1)
    out.push(word.slice(0, at) + word[at + 1] + word[at] + word.slice(at + 2));
  return out;
}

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
  // The word with its vowel put back, alone (sources find "dinosaur" even
  // when the rest of the words don't help), then the whole query so.
  const repaired = words.flatMap((word) =>
    word.length >= 5 ? missingVowel(word) : [],
  );
  // Two letters in the wrong order: a common slip, tried after the usual
  // repairs, which keep their places within the limit.
  const swaps = words.flatMap((word, index) =>
    word.length >= 4
      ? swapped(word).map((fixed) =>
          words.map((other, at) => (at === index ? fixed : other)).join(" "),
        )
      : [],
  );
  const usual = [...new Set([...repaired, ...missingVowel(query), ...tries])]
    .filter((one) => one !== query.trim().toLowerCase())
    .slice(0, MAX_TRIES);
  const extra = [...new Set(swaps)]
    .filter((one) => !usual.includes(one) && one !== query.trim().toLowerCase())
    .slice(0, MAX_SWAPS);
  return [...usual, ...extra];
}

/**
 * Titles whose letters are the typed word, written with spaces or hyphens:
 * "deathnote" is "Death Note". A comics source wants the spaces, which another
 * source's title can supply. Only a single typed word has them to find.
 */
export function spacedForms(query: string, titles: string[]) {
  const typed = query.trim();
  const wanted = plain(typed);
  if (!wanted || /\s/.test(typed)) return [];
  const apart = /[\p{L}\p{N}][\s\-\u2013\u2014][\p{L}\p{N}]/u;
  const seen = new Set<string>();
  return titles
    .filter((title) => plain(title) === wanted && apart.test(title.trim()))
    .filter(
      (title) =>
        !seen.has(title.toLowerCase()) && seen.add(title.toLowerCase()),
    )
    .slice(0, 2);
}

const fold = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/**
 * Whether a text contains the typed words, in any spacing: "deathnote" is in
 * "Death Note", "death note" is in "Deathnote", and "one punch" is in
 * "One-Punch Man". The words as typed are tried first; the spacing-free match
 * needs three letters, so a pair of letters doesn't reach across two words.
 */
export function looseIncludes(text: string, query: string) {
  const typed = fold(query.trim());
  if (!typed) return false;
  if (fold(text).includes(typed)) return true;
  const squeezed = plain(query);
  return squeezed.length >= 3 && plain(text).includes(squeezed);
}
