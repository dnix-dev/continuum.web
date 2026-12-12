// Which tours an account has seen, and which an admin has switched off.
import { isTourId } from "@/lib/tours";
import { db } from "@/server/db";

export type TourState = { done: string[]; off: string[] };

export async function loadTours(userId: string): Promise<TourState> {
  const [user, off] = await Promise.all([
    db.user.findUnique({ where: { id: userId }, select: { toursDone: true } }),
    db.disabledTour.findMany({ select: { id: true } }),
  ]);
  return { done: user?.toursDone ?? [], off: off.map((row) => row.id) };
}

/** Adds the tours to the account's finished list. Unknown ids are ignored. */
export async function markToursDone(userId: string, ids: unknown) {
  if (!Array.isArray(ids)) return;
  const known = [...new Set(ids.filter(isTourId))];
  if (!known.length) return;
  await db.$executeRaw`
    UPDATE "User"
    SET "toursDone" = ARRAY(SELECT DISTINCT unnest("toursDone" || ${known}::text[]))
    WHERE "id" = ${userId}`;
}

/** Clears the account's list, so every tour can show again. */
export async function resetTours(userId: string) {
  await db.user.update({ where: { id: userId }, data: { toursDone: [] } });
}

/** Switches a tour on or off for everyone. Callers check for an admin. */
export async function setTourEnabled(id: unknown, on: unknown) {
  if (!isTourId(id) || typeof on !== "boolean") return false;
  if (on) await db.disabledTour.deleteMany({ where: { id } });
  else
    await db.disabledTour.upsert({ where: { id }, create: { id }, update: {} });
  return true;
}
