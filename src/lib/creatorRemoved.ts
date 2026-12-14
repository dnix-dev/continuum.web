// Which of a follower's titles the creator took out of their group, as against
// ones the follower added. Titles only ever arrive by themselves, so this is
// said, and the follower chooses.

/**
 * Whether a title of the creator's is new to the follower: not in their group,
 * and not one they had from the creator and took out. A title they removed is
 * theirs to have gone, so it is not offered back as new.
 */
export function isNewFromCreator(
  id: string,
  mine: ReadonlySet<string | null>,
  known: ReadonlySet<string>,
): boolean {
  return !mine.has(id) && !known.has(id);
}

/**
 * `known` is what the follower has seen in the creator's group. Returns what to
 * remember from now on, and which titles of theirs the creator no longer has.
 * All three lists are catalogue ids.
 */
export function compareWithCreator(
  mine: string[],
  theirs: string[],
  known: string[],
): { known: string[]; removed: string[] } {
  const there = new Set(theirs);
  const here = new Set(mine);
  const seen = new Set([...known, ...mine.filter((id) => there.has(id))]);
  return {
    // Ones no longer in the follower's group are forgotten.
    known: [...seen].filter((id) => here.has(id) || there.has(id)),
    removed: [...seen].filter((id) => here.has(id) && !there.has(id)),
  };
}
