"use server";

import { headers } from "next/headers";
import { isDemoEmail } from "@/lib/demo";
import { auth } from "@/server/auth";
import {
  readAppRating,
  removeAppRating,
  RatingRefused,
  saveAppRating,
  type MyRating,
} from "@/server/appRating";
import { allow } from "@/server/rateLimit";

export type RatingAnswer =
  | { ok: true }
  | { ok: false; reason: "failed" | "invalid" | "words" | "limit" | "demo" };

async function signedIn() {
  return auth.api.getSession({ headers: await headers() });
}

/** What this person gave, or `null`: nothing yet, or not signed in. */
export async function loadAppRating(): Promise<MyRating | null> {
  const session = await signedIn();
  return session ? readAppRating(session.user.id) : null;
}

export async function submitAppRating(
  stars: unknown,
  message: unknown,
): Promise<RatingAnswer> {
  const session = await signedIn();
  if (!session) return { ok: false, reason: "failed" };
  // A demo goes by itself; its rating would be about nobody.
  if (isDemoEmail(session.user.email)) return { ok: false, reason: "demo" };
  if (!allow(session.user.id, "rating")) return { ok: false, reason: "limit" };
  try {
    await saveAppRating(session.user.id, stars, message);
    return { ok: true };
  } catch (error) {
    if (error instanceof RatingRefused)
      return { ok: false, reason: error.reason };
    console.error("Rating not saved:", (error as Error).message);
    return { ok: false, reason: "failed" };
  }
}

export async function deleteAppRating(): Promise<RatingAnswer> {
  const session = await signedIn();
  if (!session) return { ok: false, reason: "failed" };
  if (!allow(session.user.id, "rating")) return { ok: false, reason: "limit" };
  try {
    await removeAppRating(session.user.id);
    return { ok: true };
  } catch (error) {
    console.error("Rating not removed:", (error as Error).message);
    return { ok: false, reason: "failed" };
  }
}
