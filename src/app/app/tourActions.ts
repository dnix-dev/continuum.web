"use server";

import { headers } from "next/headers";
import { auth } from "@/server/auth";
import { markToursDone, resetTours } from "@/server/tours";

// Anyone can call these with anything, so each asks who is calling and only
// ever touches that account.
async function signedIn() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user.id ?? null;
}

/** A tour was finished or closed; also used to carry over a device's flags. */
export async function finishTours(ids: unknown) {
  const userId = await signedIn();
  if (!userId) return false;
  try {
    await markToursDone(userId, ids);
    return true;
  } catch (error) {
    console.error("Tour not saved:", (error as Error).message);
    return false;
  }
}

/** "Take the tour": every tour may show again. */
export async function restartTours() {
  const userId = await signedIn();
  if (!userId) return false;
  try {
    await resetTours(userId);
    return true;
  } catch (error) {
    console.error("Tours not reset:", (error as Error).message);
    return false;
  }
}
