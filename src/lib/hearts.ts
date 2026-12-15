/** A group's hearts are counted out loud only from this many up. */
export const MIN_HEARTS_SHOWN = 3;

/** The number to show, or nothing while there are too few to say. */
export function heartsShown(count: number): number | undefined {
  return count >= MIN_HEARTS_SHOWN ? count : undefined;
}

/** 999, then 1k, 1.1k … 999.9k, then 1M. Rounds down, so 1,999 reads 1.9k. */
export function compactCount(n: number): string {
  if (n < 1000) return String(n);
  const [value, unit] = n < 1_000_000 ? [n / 1000, "k"] : [n / 1_000_000, "M"];
  const floored = Math.floor(value * 10) / 10;
  return `${floored.toString().replace(/\.0$/, "")}${unit}`;
}
