// The rating a signed-in person gives Continuum itself. One each; only the
// admin reads them.
import { hasBlockedWord } from "@/lib/blockedWords";
import { db } from "@/server/db";

export const RATING_MESSAGE_MAX = 1000;

export class RatingRefused extends Error {
  constructor(readonly reason: "invalid" | "words") {
    super(reason);
  }
}

export type MyRating = { stars: number; message: string };

export async function readAppRating(userId: string): Promise<MyRating | null> {
  const rating = await db.appRating.findUnique({ where: { userId } });
  return rating && { stars: rating.stars, message: rating.message ?? "" };
}

/** Stars are whole, 1 to 5; the message is optional, trimmed, and civil. */
export async function saveAppRating(
  userId: string,
  stars: unknown,
  message: unknown,
) {
  if (typeof stars !== "number" || !Number.isInteger(stars)) {
    throw new RatingRefused("invalid");
  }
  if (stars < 1 || stars > 5) throw new RatingRefused("invalid");
  if (message !== undefined && typeof message !== "string") {
    throw new RatingRefused("invalid");
  }
  const text = (message ?? "").trim();
  if (text.length > RATING_MESSAGE_MAX) throw new RatingRefused("invalid");
  if (text && hasBlockedWord(text)) throw new RatingRefused("words");
  await db.appRating.upsert({
    where: { userId },
    create: { userId, stars, message: text || null },
    update: { stars, message: text || null },
  });
}

export async function removeAppRating(userId: string) {
  await db.appRating.deleteMany({ where: { userId } });
}
