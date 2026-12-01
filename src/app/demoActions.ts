"use server";

import { getIP } from "better-auth/api";
import { headers } from "next/headers";
import { auth } from "@/server/auth";
import { allowDemo, createDemo, DemoFull } from "@/server/demo";

export type DemoResult = "ok" | "limited" | "full" | "failed";

/** Open to anyone, so it limits itself. */
export async function startDemo(): Promise<DemoResult> {
  const requestHeaders = await headers();
  // Someone already signed in keeps their own account.
  if (await auth.api.getSession({ headers: requestHeaders })) return "ok";
  if (!allowDemo(getIP(requestHeaders, auth.options))) return "limited";
  try {
    await createDemo(requestHeaders);
    return "ok";
  } catch (error) {
    if (error instanceof DemoFull) return "full";
    console.error("Demo failed:", (error as Error).message);
    return "failed";
  }
}
