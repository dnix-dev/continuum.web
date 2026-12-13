// Hearts on shared groups: one per person per group, taken back any time. The
// creator is told how many, never who, and cannot heart their own group.
import { db } from "@/server/db";

export type HeartResult =
  { ok: true; hearts: number; hearted: boolean } | { ok: false };

/** Hearts (or un-hearts) the group behind a share link. */
export async function setHeart(
  userId: string,
  token: string,
  on: boolean,
): Promise<HeartResult> {
  const group = await db.group.findUnique({
    where: { shareToken: token },
    select: { id: true, userId: true, hiddenByModerator: true },
  });
  if (!group || group.userId === userId || group.hiddenByModerator) {
    return { ok: false };
  }
  if (on) {
    await db.groupHeart.upsert({
      where: { groupId_userId: { groupId: group.id, userId } },
      create: { groupId: group.id, userId },
      update: {},
    });
  } else {
    await db.groupHeart.deleteMany({ where: { groupId: group.id, userId } });
  }
  const hearts = await db.groupHeart.count({ where: { groupId: group.id } });
  return { ok: true, hearts, hearted: on };
}
