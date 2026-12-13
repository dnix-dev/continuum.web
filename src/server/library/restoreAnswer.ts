// Server only. What a restore request answers, whether the backup came in
// the request or from the person's Google Drive.
import type { RestoreAnswer } from "@/lib/backup";
import { BadBackup, readBackup } from "./readBackup";
import { previewRestore, restoreBackup } from "./restore";

export const answer = (body: RestoreAnswer, status = 200) =>
  Response.json(body, { status });

/**
 * `read` gives the backup as parsed data (and may throw if it can't). With
 * `restore` it is added to the library; otherwise it only says what that would
 * add.
 */
export async function restoreAnswer(
  userId: string,
  mode: string | null,
  read: () => unknown,
) {
  try {
    const backup = readBackup(read());
    return answer(
      mode === "restore"
        ? { ok: true, result: await restoreBackup(userId, backup) }
        : { ok: true, preview: await previewRestore(userId, backup) },
    );
  } catch (error) {
    if ((error as { code?: string }).code === "ERR_BUFFER_TOO_LARGE") {
      return answer({ ok: false, reason: "too-big" }, 413);
    }
    console.error("Restoring a backup failed:", (error as Error).message);
    // Not a gzip, not JSON, or not shaped like a backup.
    const bad =
      error instanceof BadBackup ||
      error instanceof SyntaxError ||
      (error as { code?: string }).code === "Z_DATA_ERROR";
    return answer({ ok: false, reason: bad ? "invalid" : "failed" }, 400);
  }
}
