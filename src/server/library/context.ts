// Shared by the save handlers: ownership checks and small writes.
import type { Prisma } from "@/generated/prisma/client";
import { ITEM_INCLUDE } from "./load";
import { SPACING, type EntryRow } from "./rows";

export type Tx = Prisma.TransactionClient;

/** Thrown for anything the user may not do, including others' data. */
export class NotAllowed extends Error {}

/** The title, only if it is this user's. */
export async function ownItem(tx: Tx, userId: string, itemId: string) {
  const item = await tx.libraryItem.findFirst({
    where: { id: itemId, userId },
    include: ITEM_INCLUDE,
  });
  if (!item) throw new NotAllowed("title");
  return item;
}

export async function ownItems(tx: Tx, userId: string, itemIds: string[]) {
  const found = await tx.libraryItem.count({
    where: { id: { in: itemIds }, userId },
  });
  if (found !== new Set(itemIds).size) throw new NotAllowed("titles");
}

export async function ownGroup(tx: Tx, userId: string, groupId: string) {
  const group = await tx.group.findFirst({ where: { id: groupId, userId } });
  if (!group) throw new NotAllowed("group");
  return group;
}

/** Marks titles as just edited, which moves them up the sidebar. */
export const touch = (tx: Tx, where: Prisma.LibraryItemWhereInput) =>
  tx.libraryItem.updateMany({ where, data: { updatedAt: new Date() } });

export function findRow(rows: EntryRow[], entryId: string) {
  const row = rows.find((candidate) => candidate.id === entryId);
  if (!row) throw new NotAllowed("entry");
  return row;
}

type UserFields = {
  title?: string;
  sortKey?: number;
  hidden?: boolean;
  watched?: boolean;
  isShort?: boolean;
  isSpecial?: boolean;
  positionMinutes?: number | null;
  positionAt?: Date | null;
  note?: string | null;
  tag?: string | null;
  linkName?: string | null;
  linkUrl?: string | null;
};

/** Changes the user's row for an entry, creating it for a catalog one. */
export async function writeRow(
  tx: Tx,
  itemId: string,
  row: EntryRow,
  fields: UserFields,
) {
  if (row.user) {
    await tx.userEntry.update({ where: { id: row.user.id }, data: fields });
  } else {
    await tx.userEntry.create({
      data: {
        itemId,
        catalogEntryId: row.catalog!.id,
        season: row.catalog!.season,
        number: row.catalog!.number,
        ...fields,
      },
    });
  }
}

/**
 * A sort key for position `index` of `rows` (the list without the entry being
 * placed). Renumbers the list first if the neighbours are too close.
 */
export async function keyAt(
  tx: Tx,
  itemId: string,
  rows: EntryRow[],
  index: number,
): Promise<number> {
  const before = rows[index - 1]?.key;
  const after = rows[index]?.key;
  if (before === undefined) {
    return after === undefined ? SPACING : after - SPACING;
  }
  if (after === undefined) return before + SPACING;
  if (after - before > 1e-6) return (before + after) / 2;

  for (const [position, row] of rows.entries()) {
    // Leave a free slot where the new entry goes.
    row.key = (position + (position >= index ? 2 : 1)) * SPACING;
    await writeRow(tx, itemId, row, { sortKey: row.key });
  }
  return (index + 1) * SPACING;
}
