/** A group's hearts are counted out loud only from this many up. */
export const MIN_HEARTS_SHOWN = 3;

/** The number to show, or nothing while there are too few to say. */
export function heartsShown(count: number): number | undefined {
  return count >= MIN_HEARTS_SHOWN ? count : undefined;
}
