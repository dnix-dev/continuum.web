"use server";

import { headers } from "next/headers";
import { isDemoEmail } from "@/lib/demo";
import {
  MAX_POSTER_BYTES,
  posterSource,
  type PosterOption,
} from "@/lib/posters";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { allowed } from "@/server/allowed";
import { typeOf, ITEM_INCLUDE } from "@/server/library/load";
import { choosePoster, uploadPoster } from "@/server/library/posters";
import { loosely } from "@/server/search/forgiving";
import { findPosters } from "@/server/search/posters";

// These can be called by anyone with any data, so each checks both.
async function currentUserId() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user.id;
}

/** `posterUrl` is what the title shows now; `null` means it didn't work. */
type PosterResult = { posterUrl: string | null } | null;

async function attempt(
  work: (userId: string) => Promise<string | null>,
): Promise<PosterResult> {
  const userId = await currentUserId();
  if (!userId) return null;
  try {
    return { posterUrl: await work(userId) };
  } catch (error) {
    console.error("Poster change rejected:", (error as Error).message);
    return null;
  }
}

export async function savePosterUpload(form: FormData) {
  const itemId = form.get("itemId");
  const file = form.get("file");
  if (typeof itemId !== "string" || !(file instanceof Blob)) return null;
  if (file.size > MAX_POSTER_BYTES) return null;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || isDemoEmail(session.user.email)) return null;
  const data = new Uint8Array(await file.arrayBuffer());
  return attempt((userId) => uploadPoster(userId, itemId, data));
}

export async function savePosterChoice(itemId: unknown, url: unknown) {
  if (typeof itemId !== "string") return null;
  if (url !== null && (typeof url !== "string" || url.length > 500)) {
    return null;
  }
  return attempt((userId) => choosePoster(userId, itemId, url));
}

/** `null` means the search failed. */
export async function searchPosters(
  itemId: unknown,
  query: unknown,
): Promise<PosterOption[] | "limited" | null> {
  const userId = await currentUserId();
  if (!userId || typeof itemId !== "string" || typeof query !== "string") {
    return null;
  }
  const item = await db.libraryItem.findFirst({
    where: { id: itemId, userId },
    include: ITEM_INCLUDE,
  });
  const source = item && posterSource(typeOf(item));
  const term = query.trim().slice(0, 100);
  if (!source || !term) return [];
  if (!(await allowed(userId, "search"))) return "limited";
  try {
    return await loosely(term, (words) => findPosters(source, words), {
      key: (option) => option.url,
    });
  } catch (error) {
    console.error("Poster search failed:", (error as Error).message);
    return null;
  }
}
