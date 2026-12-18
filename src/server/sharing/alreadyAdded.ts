// Whether a shared group is already in someone's library. It is when one of
// their groups follows its link (it was imported and not unlinked since), so
// the sharer adding a title later does not make it addable again; the group's
// refresh button brings the new ones. Otherwise it is read from what they
// have: a group of the same name (ignoring case) holding every title shared.
import { db } from "@/server/db";
import { comparisonKey, ownSharable } from "@/server/sharing/ownTitles";

/** Reads the person's groups once; then answers for any shared group. */
export async function addedCheck(
  userId: string,
  only?: string,
  /** With `only`: a group following this link counts, whatever it is called. */
  token?: string,
) {
  const groups = await db.group.findMany({
    orderBy: { id: "asc" },
    where: {
      userId,
      ...(only && {
        OR: [
          { name: { equals: only, mode: "insensitive" } },
          ...(token ? [{ sourceToken: token }] : []),
        ],
      }),
    },
    select: {
      id: true,
      name: true,
      sourceToken: true,
      memberships: {
        select: {
          item: {
            select: {
              catalogTitleId: true,
              customTypeId: true,
              type: true,
              title: true,
              year: true,
              customType: { select: { name: true } },
            },
          },
        },
      },
    },
  });
  const mine = groups.map((group) => ({
    id: group.id,
    name: group.name.toLowerCase(),
    source: group.sourceToken,
    // The titles from search it holds, and the ones typed in by key.
    held: new Set(
      group.memberships.flatMap(({ item }) =>
        item.catalogTitleId
          ? [item.catalogTitleId]
          : ownSharable(item)
            ? [comparisonKey(item)]
            : [],
      ),
    ),
  }));
  // The id of their group that holds it, if one does.
  const has = (name: string, catalogIds: string[], link?: string) =>
    catalogIds.length > 0
      ? ((link ? mine.find((group) => group.source === link) : undefined)?.id ??
        mine.find(
          (group) =>
            group.name === name.toLowerCase() &&
            catalogIds.every((id) => group.held.has(id)),
        )?.id)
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
  // Their group that follows this link: the one they added from it.
  const following = (link: string) =>
    mine.find((group) => group.source === link)?.id;
  // Their group of this name that holds every title, though it was not added
  // from this link (made by hand, or from someone else's group): nothing here
  // would be new to them, but it is not this group.
  const holding = (name: string, catalogIds: string[], link?: string) => {
    if (catalogIds.length === 0) return undefined;
    const found = mine.find(
      (group) =>
        group.source !== link &&
        group.name === name.toLowerCase() &&
        catalogIds.every((id) => group.held.has(id)),
    );
    return found && { id: found.id, name: groups[mine.indexOf(found)].name };
  };
  return Object.assign(has, { identical, sameName, following, holding });
}

export async function alreadyAdded(
  userId: string,
  name: string,
  catalogIds: string[],
  token?: string,
) {
  return (await addedCheck(userId, name, token))(name, catalogIds, token);
}

/**
 * Why adding this group would do nothing: "added" when one of their groups
 * follows its link, "holds" when a group of the same name has every title but
 * came from elsewhere. Nothing otherwise.
 */
export async function alreadyHas(
  userId: string,
  name: string,
  catalogIds: string[],
  token: string,
): Promise<"added" | "holds" | undefined> {
  const check = await addedCheck(userId, name, token);
  if (check.following(token)) return "added";
  if (check.holding(name, catalogIds, token)) return "holds";
  return undefined;
}
