// A group's titles can have places, once it is reordered. These keep them.
import type { Prisma } from "@/generated/prisma/client";
import { inListOrder, type Placed } from "@/lib/listOrder";
import type { Tx } from "./context";

/** Database order for a group's titles: by place, then by when they were added. */
export const LIST_ORDER: Prisma.GroupMembershipOrderByWithRelationInput[] = [
  { position: { sort: "asc", nulls: "last" } },
  { addedAt: "asc" },
];

/** The group's members in list order. */
export async function membersOf(tx: Tx, groupId: string): Promise<Placed[]> {
  const rows = await tx.groupMembership.findMany({
    where: { groupId },
    select: { itemId: true, position: true, addedAt: true },
  });
  return inListOrder(rows);
}

/**
 * Puts a group's titles in release order: by year, the ones with no year at
 * the end, and titles of one year as they were.
 */
export async function placeByRelease(tx: Tx, groupId: string) {
  const members = await membersOf(tx, groupId);
  if (members.length < 2) return;
  const years = await tx.libraryItem.findMany({
    where: { id: { in: members.map((member) => member.itemId) } },
    select: { id: true, year: true, catalogTitle: { select: { year: true } } },
  });
  // A title from search keeps its year with the catalogue; a typed one, itself.
  const yearOf = new Map(
    years.map((row) => [row.id, row.year ?? row.catalogTitle?.year ?? null]),
  );
  const sorted = members
    .map((member, index) => ({ id: member.itemId, index }))
    .sort((a, b) => {
      const x = yearOf.get(a.id) ?? Infinity;
      const y = yearOf.get(b.id) ?? Infinity;
      return x === y ? a.index - b.index : x - y;
    });
  await placeAll(
    tx,
    groupId,
    sorted.map((member) => member.id),
  );
}

/** Gives the titles places 1, 2, 3... in the order given. */
export async function placeAll(tx: Tx, groupId: string, itemIds: string[]) {
  if (!itemIds.length) return;
  const places = itemIds.map((_, index) => index + 1);
  await tx.$executeRaw`
    UPDATE "GroupMembership" AS member
    SET "position" = placed.place
    FROM unnest(${itemIds}::text[], ${places}::int[]) AS placed(id, place)
    WHERE member."groupId" = ${groupId} AND member."itemId" = placed.id`;
}

/**
 * Puts titles in a group. Once the group has an order, the ones not in it yet
 * go at the end, in the order given; ones it holds already stay where they
 * are. Before that, they are simply added.
 */
export async function addMembers(tx: Tx, groupId: string, itemIds: string[]) {
  const members = await membersOf(tx, groupId);
  if (!members.some((member) => member.position !== null)) {
    await tx.groupMembership.createMany({
      data: itemIds.map((itemId) => ({ groupId, itemId })),
      skipDuplicates: true,
    });
    return;
  }
  const have = new Set(members.map((member) => member.itemId));
  const last = Math.max(0, ...members.map((member) => member.position ?? 0));
  const fresh = [...new Set(itemIds)].filter((id) => !have.has(id));
  await tx.groupMembership.createMany({
    data: fresh.map((itemId, index) => ({
      groupId,
      itemId,
      position: last + index + 1,
    })),
    skipDuplicates: true,
  });
}
