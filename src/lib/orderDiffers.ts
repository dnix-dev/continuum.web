/**
 * Whether two lists put the ids they share in a different order. Ids only one
 * of them has are left out: a title someone added is not an order that changed.
 */
export function orderDiffers(creator: string[], mine: string[]): boolean {
  const there = new Set(creator);
  const here = new Set(mine);
  const a = creator.filter((id) => here.has(id));
  const b = mine.filter((id) => there.has(id));
  return a.length !== b.length || a.some((id, at) => id !== b[at]);
}
