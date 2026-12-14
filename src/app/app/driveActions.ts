"use server";

import { headers } from "next/headers";
import { auth } from "@/server/auth";
import {
  backUpToDrive,
  disconnectDrive,
  driveStatus,
  type BackupOutcome,
  type DriveStatus,
} from "@/server/driveBackup";

/** Whether Google Drive backup can be used, and whether it is on. */
export async function loadDriveStatus(): Promise<DriveStatus | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  try {
    return await driveStatus(session.user.id);
  } catch (error) {
    console.error("Drive status not read:", (error as Error).message);
    return null;
  }
}

/** "Back up now": the signed-in account's library, to its Drive folder. */
export async function backUpNow(): Promise<BackupOutcome | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  return backUpToDrive(session.user.id, { asked: true });
}

/** Stops the Drive backup and deletes the copy in Drive. */
export async function disconnectGoogleDrive(): Promise<
  "deleted" | "kept" | "failed"
> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return "failed";
  try {
    const { copyDeleted } = await disconnectDrive(session.user.id);
    return copyDeleted ? "deleted" : "kept";
  } catch (error) {
    console.error("Drive not disconnected:", (error as Error).message);
    return "failed";
  }
}
