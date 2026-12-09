// Whether a shared group is already in someone's library. Imports are not
// recorded per person, so it is read from what they have: a group of the same
// name (ignoring case) holding every title shared. Deleting that group, or the
// sharer adding a title, makes it addable again.
import { db } from "@/server/db";

/** Reads the person's groups once; then answers for any shared group. */
export async function addedCheck(userId: string, only?: string) {
  const groups = await db.group.findMany({
    orderBy: { id: "asc" },
    where: {
      userId,
      ...(only && { name: { equals: only, mode: "insensitive" } }),
    },
    select: {
      id: true,
      name: true,
      memberships: {
        select: { item: { select: { catalogTitleId: true } } },
      },
    },
  });
  const mine = groups.map((group) => ({
    id: group.id,
    name: group.name.toLowerCase(),
    held: new Set(group.memberships.map(({ item }) => item.catalogTitleId)),
  }));
  // The id of their group that holds it, if one does.
  const has = (name: string, catalogIds: string[]) =>
    catalogIds.length > 0
      ? mine.find(
          (group) =>
            group.name === name.toLowerCase() &&
            catalogIds.every((id) => group.held.has(id)),
        )?.id
      : undefined;
  // The name of any of their groups that holds every one of these titles,
  // whatever it is called: nothing in the shared group would be new to them.
  const identical = (catalogIds: string[]) =>
    catalogIds.length > 0
      ? groups.find((group, index) =>
          catalogIds.every((id) => mine[index].held.has(id)),
        )?.name
      : undefined;
  // Their group of this name that is missing some of the titles: adding the
  // shared group would join it. Its name, and how many titles it would gain.
  const sameName = (name: string, catalogIds: string[]) => {
    const found = mine.find((group) => group.name === name.toLowerCase());
    if (!found || catalogIds.length === 0) return undefined;
    return {
      name: groups[mine.indexOf(found)].name,
      fresh: catalogIds.filter((id) => !found.held.has(id)).length,
    };
  };
  return Object.assign(has, { identical, sameName });
}

export async function alreadyAdded(
  userId: string,
  name: string,
  catalogIds: string[],
) {
  return (await addedCheck(userId, name))(name, catalogIds);
}
