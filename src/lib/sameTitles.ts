// A group copied from someone's link can't be shared on while it holds the very
// same titles: the new link would only repeat theirs.

/**
 * Whether two groups hold the same titles, by their source ids ("tmdb:tv:1").
 * Order doesn't matter. A title with no id (one the group's creator keeps
 * private) is never in the other group, so it makes them differ. A title typed
 * in has an id of its own when the creator passes those on.
 */
export function sameTitles(
  mine: (string | undefined)[],
  theirs: string[],
): boolean {
  const have = new Set(mine);
  const source = new Set(theirs);
  return have.size === source.size && [...have].every((id) => source.has(id!));
}
