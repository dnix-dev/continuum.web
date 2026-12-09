"use server";

import { headers } from "next/headers";
import { auth } from "@/server/auth";
import {
  importSharedGroup,
  previewSharedGroup,
  type ImportPreview,
  type ImportResult,
} from "@/server/sharing/importGroup";

/** Copies the group into the signed-in person's library. */
export async function importShared(
  token: unknown,
  options?: unknown,
): Promise<ImportResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, reason: "failed" };
  if (typeof token !== "string" || !/^[\w-]{1,80}$/.test(token)) {
    return { ok: false, reason: "gone" };
  }
  const follow =
    typeof options === "object" &&
    options !== null &&
    "follow" in options &&
    typeof options.follow === "boolean"
      ? options.follow
      : undefined;
  return importSharedGroup(session.user.id, token, { follow });
}

/** What adding the group would do, for the confirm before it. */
export async function previewImport(token: unknown): Promise<ImportPreview> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || typeof token !== "string" || !/^[\w-]{1,80}$/.test(token)) {
    return { ok: false, reason: "gone" };
  }
  return previewSharedGroup(session.user.id, token);
}
