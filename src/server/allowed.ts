import { getIP } from "better-auth/api";
import { headers } from "next/headers";
import { auth } from "./auth";
import { allow, type LIMITS } from "./rateLimit";

/** Whether this request is within its limits; counts it if so. */
export async function allowed(userId: string, kind: keyof typeof LIMITS) {
  // The address the sign-in limits use too.
  return allow(userId, kind, getIP(await headers(), auth.options));
}
