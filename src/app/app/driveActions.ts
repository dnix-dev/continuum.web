"use server";

import { headers } from "next/headers";
import { auth } from "@/server/auth";
import { driveStatus, type DriveStatus } from "@/server/driveBackup";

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
