// Server only. The plain rules of the Drive backup: no database, no network.
import { createHash } from "node:crypto";
import { DRIVE_SCOPE } from "@/lib/drive";

/** Drive was allowed, and there is a refresh token to use it later. */
export function hasDriveAccess(
  account: { scope: string | null; refreshToken: string | null } | null,
) {
  const scopes = account?.scope?.split(/[\s,]+/) ?? [];
  return Boolean(account?.refreshToken && scopes.includes(DRIVE_SCOPE));
}

/** A short fingerprint of a backup, leaving out when it was made. */
export function fingerprint(backup: object) {
  return createHash("sha256")
    .update(JSON.stringify({ ...backup, exportedAt: "" }))
    .digest("hex");
}
