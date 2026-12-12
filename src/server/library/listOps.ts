// A list is a group whose titles have a place. These keep those places.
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
 * Puts titles in a group. In a list, the ones not in it yet go at the end, in
 * the order given; ones it holds already stay where they are.
 */
export async function addMembers(
  tx: Tx,
  group: { id: string; kind: string },
  itemIds: string[],
) {
  if (group.kind !== "list") {
    await tx.groupMembership.createMany({
      data: itemIds.map((itemId) => ({ groupId: group.id, itemId })),
      skipDuplicates: true,
    });
    return;
  }
  const members = await membersOf(tx, group.id);
  const have = new Set(members.map((member) => member.itemId));
  const last = Math.max(0, ...members.map((member) => member.position ?? 0));
  const fresh = [...new Set(itemIds)].filter((id) => !have.has(id));
  await tx.groupMembership.createMany({
    data: fresh.map((itemId, index) => ({
      groupId: group.id,
      itemId,
      position: last + index + 1,
    })),
    skipDuplicates: true,
  });
}
