// Server only. Backing up to the signed-in person's own Google Drive.
import { DRIVE_SCOPE } from "@/lib/drive";
import { isDemoEmail } from "@/lib/demo";
import { db } from "./db";
import { googleKeys } from "./google";

export type DriveStatus = {
  /** Google is set up here, and this account can use it. */
  available: boolean;
  /** Drive access was given, and can be used without them being here. */
  connected: boolean;
};

/**
 * Whether the account has let the app use its Drive folder. That takes the
 * permission, and a refresh token to use it later without them.
 */
export async function driveStatus(userId: string): Promise<DriveStatus> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { email: true },
  });
  if (!googleKeys || !user || isDemoEmail(user.email)) {
    return { available: false, connected: false };
  }
  const account = await db.account.findFirst({
    where: { userId, providerId: "google" },
    select: { scope: true, refreshToken: true },
  });
  const scopes = account?.scope?.split(/[\s,]+/) ?? [];
  return {
    available: true,
    connected: Boolean(account?.refreshToken && scopes.includes(DRIVE_SCOPE)),
  };
}
