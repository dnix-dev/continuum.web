import { headers } from "next/headers";
import { MAX_UNPACKED } from "@/lib/backup";
import { allowed } from "@/server/allowed";
import { auth } from "@/server/auth";
import { driveAccessToken, driveStatus } from "@/server/driveBackup";
import { DriveRefused, readBackupFile } from "@/server/driveFiles";
import { answer, restoreAnswer } from "@/server/library/restoreAnswer";

// A large backup may need titles fetched from their sources.
export const maxDuration = 300;

/**
 * Restores from the backup in the person's own Google Drive folder. With
 * `?mode=restore` it is added to the library; otherwise it only says what that
 * would add. Only this site's own pages may ask.
 */
export async function POST(request: Request) {
  const incoming = await headers();
  const session = await auth.api.getSession({ headers: incoming });
  const origin = request.headers.get("origin");
  if (!session || !origin || URL.parse(origin)?.host !== incoming.get("host")) {
    return new Response(null, { status: 404 });
  }
  const userId = session.user.id;
  if (!(await allowed(userId, "restore"))) {
    return answer({ ok: false, reason: "limited" }, 429);
  }
  if (!(await driveStatus(userId)).connected) {
    return answer({ ok: false, reason: "reconnect" });
  }
  let text: string | null;
  try {
    text = await readBackupFile(await driveAccessToken(userId), MAX_UNPACKED);
  } catch (error) {
    console.error("Drive backup not read:", (error as Error).message);
    return answer(
      {
        ok: false,
        reason: error instanceof DriveRefused ? "reconnect" : "failed",
      },
      error instanceof DriveRefused ? 200 : 502,
    );
  }
  if (text === null) return answer({ ok: false, reason: "no-copy" });
  const { searchParams } = new URL(request.url);
  return restoreAnswer(userId, searchParams.get("mode"), () =>
    JSON.parse(text),
  );
}
