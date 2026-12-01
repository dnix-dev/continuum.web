// Saving a chosen or uploaded poster. Every query is filtered by the user.
import { MAX_POSTER_BYTES } from "@/lib/posters";
import { db } from "@/server/db";
import { safeImage } from "@/server/search/http";
import { NotAllowed, ownItem, touch } from "./context";

/** The browser sends JPEG; anything else is refused. */
export const isJpeg = (data: Uint8Array) =>
  data.length > 3 &&
  data.length <= MAX_POSTER_BYTES &&
  data[0] === 0xff &&
  data[1] === 0xd8 &&
  data[2] === 0xff;

export async function uploadPoster(
  userId: string,
  itemId: string,
  data: Uint8Array<ArrayBuffer>,
) {
  if (!isJpeg(data)) throw new NotAllowed("not a poster-sized JPEG");
  // The version makes browsers fetch a replaced picture.
  const posterUrl = `/api/posters/${encodeURIComponent(itemId)}?v=${Date.now()}`;
  await db.$transaction(async (tx) => {
    const item = await ownItem(tx, userId, itemId);
    await tx.itemPoster.upsert({
      where: { itemId: item.id },
      create: { itemId: item.id, data },
      update: { data },
    });
    await tx.libraryItem.update({
      where: { id: item.id },
      data: { posterUrl },
    });
    await touch(tx, { id: item.id });
  });
  return posterUrl;
}

/**
 * Uses an online picture, or with `null` goes back to the original. Only the
 * sources' own addresses are accepted. Returns what is now shown.
 */
export async function choosePoster(
  userId: string,
  itemId: string,
  url: string | null,
) {
  const posterUrl = url === null ? null : safeImage(url);
  if (posterUrl === undefined) throw new NotAllowed("poster address");
  return db.$transaction(async (tx) => {
    const item = await ownItem(tx, userId, itemId);
    await tx.itemPoster.deleteMany({ where: { itemId: item.id } });
    await tx.libraryItem.update({
      where: { id: item.id },
      data: { posterUrl },
    });
    await touch(tx, { id: item.id });
    return posterUrl ?? item.catalogTitle?.posterUrl ?? null;
  });
}
