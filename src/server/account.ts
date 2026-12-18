// Changing your own details. `userId` comes from the session only.
import { cleanDisplayName } from "@/lib/names";
import { db } from "@/server/db";

export async function renameUser(userId: string, name: string) {
  const cleaned = cleanDisplayName(name);
  if (!cleaned) throw new Error("not a name");
  await db.user.update({ where: { id: userId }, data: { name: cleaned } });
}

/** The look the user chose, or nothing if they never saved one. */
export async function readLook(userId: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { themeMode: true, accent: true },
  });
  return { mode: user?.themeMode ?? null, accent: user?.accent ?? null };
}

export async function saveLook(userId: string, mode: string, accent: string) {
  await db.user.update({
    where: { id: userId },
    data: { themeMode: mode, accent },
  });
}
