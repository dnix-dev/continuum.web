// The poster a sharer uploaded or chose is what others see for that title; the
// source's is used only where they kept it.
import { db } from "@/server/db";
import { choosePoster, uploadPoster } from "@/server/library/posters";

const UPLOAD = "/api/posters/";

type Shared = {
  id: string;
  posterUrl: string | null;
  catalogTitle: { posterUrl: string | null } | null;
};

/** The picture a title shows to someone else, while `token` is live. */
export function posterFor(item: Shared, token: string) {
  const own = item.posterUrl;
  if (!own) return item.catalogTitle?.posterUrl ?? undefined;
  // An upload is served to others only through the share link.
  if (!own.startsWith(UPLOAD)) return own;
  const version = own.split("?")[1] ?? "";
  return `/api/share/${token}/poster/${encodeURIComponent(item.id)}?${version}`;
}

/** The bytes behind that address; `null` once the link no longer allows them. */
export async function sharedPoster(token: string, itemId: string) {
  if (!token) return null;
  const poster = await db.itemPoster.findFirst({
    where: {
      itemId,
      item: {
        memberships: { some: { group: { shareToken: token } } },
        // From search, or typed in when the group passes those on.
        OR: [
          { catalogTitleId: { not: null }, customTypeId: null },
          {
            catalogTitleId: null,
            type: { not: "COLLECTION" },
            memberships: {
              some: { group: { shareToken: token, shareOwnTitles: true } },
            },
          },
        ],
      },
    },
    select: { data: true },
  });
  return poster?.data ?? null;
}

/**
 * Gives a title just added the sharer's picture, as the viewer's own copy, so
 * it stays when sharing stops. Titles they already had are never touched.
 */
export async function copyPoster(userId: string, itemId: string, from: Shared) {
  if (!from.posterUrl) return;
  try {
    if (!from.posterUrl.startsWith(UPLOAD)) {
      await choosePoster(userId, itemId, from.posterUrl);
      return;
    }
    const poster = await db.itemPoster.findUnique({
      where: { itemId: from.id },
      select: { data: true },
    });
    if (poster) {
      await uploadPoster(userId, itemId, new Uint8Array(poster.data));
    }
  } catch (error) {
    // The title is added either way, only without a picture.
    console.error("Copying a shared poster failed:", error);
  }
}
