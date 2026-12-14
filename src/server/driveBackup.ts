// Server only. Backing up to the signed-in person's own Google Drive.
import { DRIVE_SCOPE } from "@/lib/drive";
import { isDemoEmail } from "@/lib/demo";
import { auth } from "./auth";
import { db } from "./db";
import {
  deleteBackups,
  DriveRefused,
  findBackups,
  revokeAccess,
  saveBackup,
} from "./driveFiles";
import { fingerprint, hasDriveAccess } from "./driveRules";
import { googleKeys } from "./google";
import { buildBackup } from "./library/backup";

export type DriveStatus = {
  /** Google is set up here, and this account can use it. */
  available: boolean;
  /** Drive access was given, and can be used without them being here. */
  connected: boolean;
  /** When the last copy was saved (or found up to date), as an ISO time. */
  lastAt: string | null;
  /** Why the last try failed: Google has to be connected again, or it will retry. */
  error: "reconnect" | "failed" | null;
};

/**
 * Whether the account has let the app use its Drive folder. That takes the
 * permission, and a refresh token to use it later without them.
 */
export async function driveStatus(userId: string): Promise<DriveStatus> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      email: true,
      driveBackupAt: true,
      driveBackupError: true,
    },
  });
  if (!googleKeys || !user || isDemoEmail(user.email)) {
    return { available: false, connected: false, lastAt: null, error: null };
  }
  const account = await db.account.findFirst({
    where: { userId, providerId: "google" },
    select: { scope: true, refreshToken: true },
  });

  return {
    available: true,
    connected: hasDriveAccess(account),
    lastAt: user.driveBackupAt?.toISOString() ?? null,
    error:
      user.driveBackupError === "reconnect" ||
      user.driveBackupError === "failed"
        ? user.driveBackupError
        : null,
  };
}

/**
 * A token to use the account's Drive folder, renewed if it has run out. If
 * Google won't give one, the access is gone: the person connects again.
 */
export async function driveAccessToken(userId: string) {
  const account = await db.account.findFirst({
    where: { userId, providerId: "google" },
    select: { id: true },
  });
  if (!account) throw new DriveRefused("no Google account");
  try {
    const { accessToken } = await auth.api.getAccessToken({
      body: { accountId: account.id, userId },
    });
    return accessToken;
  } catch {
    throw new DriveRefused("no access token");
  }
}

export type BackupOutcome =
  /** A new copy is in Drive. */
  | "saved"
  /** The library hasn't changed since the copy in Drive. */
  | "unchanged"
  /** A copy was made a moment ago. */
  | "recent"
  /** Drive isn't connected, or Google took the access away. */
  | "reconnect"
  /** Something went wrong; it will be tried again. */
  | "failed";

/** The shortest time between two backups someone asks for. */
const MIN_GAP_MS = 60_000;

/**
 * Saves the account's library to its Drive folder. A library that hasn't
 * changed isn't sent again, unless the file has gone. Never throws: what
 * happened is returned, and kept for the Settings card.
 */
export async function backUpToDrive(
  userId: string,
  { asked = false }: { asked?: boolean } = {},
): Promise<BackupOutcome> {
  const keep = (data: {
    driveBackupAt?: Date;
    driveBackupHash?: string;
    driveBackupError: string | null;
  }) => db.user.update({ where: { id: userId }, data });
  try {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { driveBackupAt: true, driveBackupHash: true },
    });
    const status = await driveStatus(userId);
    if (!user || !status.connected) return "reconnect";
    if (
      asked &&
      user.driveBackupAt &&
      Date.now() - user.driveBackupAt.getTime() < MIN_GAP_MS
    ) {
      return "recent";
    }
    const now = new Date();
    const backup = await buildBackup(userId, now);
    const hash = fingerprint(backup);
    const accessToken = await driveAccessToken(userId);
    const there = await findBackups(accessToken);
    if (there.length > 0 && hash === user.driveBackupHash) {
      await keep({ driveBackupAt: now, driveBackupError: null });
      return "unchanged";
    }
    await saveBackup(accessToken, JSON.stringify(backup));
    await keep({
      driveBackupAt: now,
      driveBackupHash: hash,
      driveBackupError: null,
    });
    return "saved";
  } catch (error) {
    const refused = error instanceof DriveRefused;
    console.error("Drive backup failed:", (error as Error).message);
    await keep({ driveBackupError: refused ? "reconnect" : "failed" }).catch(
      () => {},
    );
    return refused ? "reconnect" : "failed";
  }
}

/**
 * The daily run: every connected account, the longest waiting first, within
 * the time the host allows. One account failing doesn't stop the others.
 */
export async function backUpAllToDrive(budgetMs = 240_000, most = 200) {
  const started = Date.now();
  const accounts = await db.account.findMany({
    where: {
      providerId: "google",
      refreshToken: { not: null },
      scope: { contains: DRIVE_SCOPE },
    },
    select: { userId: true },
    orderBy: { user: { driveBackupAt: { sort: "asc", nulls: "first" } } },
    take: most,
  });
  const counts = { saved: 0, unchanged: 0, reconnect: 0, failed: 0 };
  for (const { userId } of accounts) {
    if (Date.now() - started > budgetMs) break;
    const outcome = await backUpToDrive(userId);
    if (outcome in counts) counts[outcome as keyof typeof counts] += 1;
  }
  return counts;
}

/**
 * Stops the Drive backup: the copy in the folder is deleted, Google is told
 * the access is over, and the keys are forgotten here. The Google sign-in, if
 * the account has one, is kept. Deleting the copy and telling Google are tried
 * but never stop the rest: with no way to reach Google, the keys still go.
 */
export async function disconnectDrive(
  userId: string,
): Promise<{ copyDeleted: boolean }> {
  const account = await db.account.findFirst({
    where: { userId, providerId: "google" },
    select: { id: true, scope: true, refreshToken: true },
  });
  // With no access there is no copy that could be reached.
  let copyDeleted = !hasDriveAccess(account);
  if (!copyDeleted) {
    try {
      const token = await driveAccessToken(userId);
      await deleteBackups(token);
      copyDeleted = true;
      await revokeAccess(token);
    } catch (error) {
      console.error("Drive not fully cleared:", (error as Error).message);
    }
  }
  if (account) {
    const kept = (account.scope?.split(/[\s,]+/) ?? []).filter(
      (scope) => scope && scope !== DRIVE_SCOPE,
    );
    await db.account.update({
      where: { id: account.id },
      data: {
        accessToken: null,
        refreshToken: null,
        accessTokenExpiresAt: null,
        refreshTokenExpiresAt: null,
        scope: kept.length ? kept.join(",") : null,
      },
    });
  }
  await db.user.update({
    where: { id: userId },
    data: {
      driveBackupAt: null,
      driveBackupHash: null,
      driveBackupError: null,
    },
  });
  return { copyDeleted };
}
