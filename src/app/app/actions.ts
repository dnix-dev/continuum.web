"use server";

import { headers } from "next/headers";
import type { LibraryData, SaveResult } from "@/lib/libraryOps";
import { auth } from "@/server/auth";
import { applyOp } from "@/server/library/apply";
import { loadLibrary } from "@/server/library/load";
import { parseOp } from "@/server/library/validate";
import { searchSources } from "@/server/search";
import type { SearchResult } from "@/types/media";

// These can be called by anyone, so each checks the session itself.
async function currentUserId() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user.id;
}

export async function saveLibrary(change: unknown): Promise<SaveResult> {
  const userId = await currentUserId();
  if (!userId) return { ok: false, reason: "signed-out" };
  try {
    const item = await applyOp(userId, parseOp(change));
    return { ok: true, item: item ?? undefined };
  } catch (error) {
    // Details stay in the server log.
    console.error("Library change rejected:", error);
    return { ok: false, reason: "failed" };
  }
}

export async function fetchLibrary(): Promise<LibraryData | null> {
  const userId = await currentUserId();
  return userId ? loadLibrary(userId) : null;
}

/** `null` means the search failed (or the session has ended). */
export async function searchTitles(
  query: unknown,
): Promise<SearchResult[] | null> {
  if (!(await currentUserId())) return null;
  if (typeof query !== "string") return null;
  const term = query.trim().slice(0, 100);
  if (!term) return [];
  try {
    return await searchSources(term);
  } catch (error) {
    console.error("Search failed:", (error as Error).message);
    return null;
  }
}
