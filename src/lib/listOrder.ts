/** Groups can be put in an order; these keep to it. */

/** One member as the database holds it. */
export type Placed = { itemId: string; position: number | null; addedAt: Date };

/**
 * The members in list order: by place, those not placed yet after them, and
 * ties (or no place at all) by when they were added.
 */
export function inListOrder<T extends Placed>(members: T[]): T[] {
  return [...members].sort(
    (a, b) =>
      (a.position ?? Infinity) - (b.position ?? Infinity) ||
      a.addedAt.getTime() - b.addedAt.getTime() ||
      (a.itemId < b.itemId ? -1 : 1),
  );
}

/**
 * The order after someone moves titles: the ones named come first, as named,
 * then every other member as it was. Names that aren't members, or repeat,
 * are `null`: the caller refuses them.
 */
export function reordered(
  current: string[],
  wanted: string[],
): string[] | null {
  const have = new Set(current);
  const seen = new Set<string>();
  for (const id of wanted) {
    if (!have.has(id) || seen.has(id)) return null;
    seen.add(id);
  }
  return [...wanted, ...current.filter((id) => !seen.has(id))];
}
