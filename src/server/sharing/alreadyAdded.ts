// Whether a shared group is already in someone's library. Imports are not
// recorded per person, so it is read from what they have: a group of the same
// name (ignoring case) holding every title shared. Deleting that group, or the
// sharer adding a title, makes it addable again.
import { db } from "@/server/db";

/** Reads the person's groups once; then answers for any shared group. */
export async function addedCheck(userId: string, only?: string) {
  const groups = await db.group.findMany({
    where: {
      userId,
      ...(only && { name: { equals: only, mode: "insensitive" } }),
    },
    select: {
      name: true,
      memberships: {
        select: { item: { select: { catalogTitleId: true } } },
      },
    },
  });
  const mine = groups.map((group) => ({
    name: group.name.toLowerCase(),
    held: new Set(group.memberships.map(({ item }) => item.catalogTitleId)),
  }));
  return (name: string, catalogIds: string[]) =>
    catalogIds.length > 0 &&
    mine.some(
      (group) =>
        group.name === name.toLowerCase() &&
        catalogIds.every((id) => group.held.has(id)),
    );
}

export async function alreadyAdded(
  userId: string,
  name: string,
  catalogIds: string[],
) {
  return (await addedCheck(userId, name))(name, catalogIds);
}
