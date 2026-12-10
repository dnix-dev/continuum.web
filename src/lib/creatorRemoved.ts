// Which of a follower's titles the creator took out of their group, as against
// ones the follower added. Titles only ever arrive by themselves, so this is
// said, and the follower chooses.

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
