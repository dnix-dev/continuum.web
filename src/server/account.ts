// Changing your own details. `userId` comes from the session only.
import { cleanName } from "@/lib/names";
import { db } from "@/server/db";

export async function renameUser(userId: string, name: string) {
  const cleaned = cleanName(name);
  if (!cleaned) throw new Error("not a name");
  await db.user.update({ where: { id: userId }, data: { name: cleaned } });
}
