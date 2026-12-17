/** One word for each rating, 1 to 5. */
export const RATING_WORDS = [
  "Poor",
  "Could be better",
  "Good",
  "Great",
  "Love it",
] as const;

export const wordOf = (stars: number) => RATING_WORDS[stars - 1];
