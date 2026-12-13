"use server";

import { headers } from "next/headers";
import { auth } from "@/server/auth";
import { allowed } from "@/server/allowed";
import {
  importSharedGroup,
  previewSharedGroup,
  type ImportPreview,
  type ImportResult,
} from "@/server/sharing/importGroup";
import { setHeart, type HeartResult } from "@/server/sharing/hearts";
import {
  REPORT_REASONS,
  reportGroup,
  type ReportReason,
} from "@/server/sharing/moderation";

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
  if (!(await allowed(session.user.id, "import"))) {
    return { ok: false, reason: "failed" };
  }
  return importSharedGroup(session.user.id, token, { follow });
}

/** Reports a shared group. One per person for each group. */
export async function reportShared(
  token: unknown,
  reason: unknown,
): Promise<boolean> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || typeof token !== "string" || !/^[\w-]{1,80}$/.test(token)) {
    return false;
  }
  if (!REPORT_REASONS.includes(reason as ReportReason)) return false;
  return reportGroup(session.user.id, token, reason as ReportReason);
}

/** What adding the group would do, for the confirm before it. */
export async function previewImport(token: unknown): Promise<ImportPreview> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || typeof token !== "string" || !/^[\w-]{1,80}$/.test(token)) {
    return { ok: false, reason: "gone" };
  }
  return previewSharedGroup(session.user.id, token);
}

/** Hearts a shared group, or takes the heart back. */
export async function heartShared(
  token: unknown,
  on: unknown,
): Promise<HeartResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (
    !session ||
    typeof token !== "string" ||
    !/^[\w-]{1,80}$/.test(token) ||
    typeof on !== "boolean"
  ) {
    return { ok: false };
  }
  if (!(await allowed(session.user.id, "heart"))) return { ok: false };
  return setHeart(session.user.id, token, on);
}
