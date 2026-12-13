// Server only. The few calls to Google Drive the backup needs, all in the
// app's own hidden folder. `request` is `fetch`, so a test can stand in for it.

const API = "https://www.googleapis.com";
/** The one file kept: each backup replaces the one before. */
export const BACKUP_FILE = "continuum-backup.json";

/** Google no longer lets the app in: the person has to connect again. */
export class DriveRefused extends Error {}
/** Anything else that went wrong: worth trying again later. */
export class DriveFailed extends Error {}

type Request = typeof fetch;

async function answer(response: Response, what: string) {
  if (response.ok) return response;
  if (response.status === 401) throw new DriveRefused(what);
  if (response.status === 403) {
    const body = await response.text().catch(() => "");
    // A permission taken away; a busy moment (rate limit, quota) is not that.
    if (/insufficientPermissions|authError|forbidden/i.test(body)) {
      throw new DriveRefused(what);
    }
  }
  throw new DriveFailed(`${what}: ${response.status}`);
}

/** The ids of the backup file in the app folder; normally one. */
export async function findBackups(
  token: string,
  request: Request = fetch,
): Promise<string[]> {
  const query = new URLSearchParams({
    spaces: "appDataFolder",
    q: `name = '${BACKUP_FILE}' and trashed = false`,
    fields: "files(id)",
    orderBy: "modifiedTime desc",
    pageSize: "10",
  });
  const response = await answer(
    await request(`${API}/drive/v3/files?${query}`, {
      headers: { authorization: `Bearer ${token}` },
    }),
    "list",
  );
  const body = (await response.json()) as { files?: { id: string }[] };
  return (body.files ?? []).map((file) => file.id);
}

/**
 * The text of the backup in the folder, or `null` when there is none. A file
 * larger than `most` bytes is refused rather than read.
 */
export async function readBackupFile(
  token: string,
  most: number,
  request: Request = fetch,
): Promise<string | null> {
  const [id] = await findBackups(token, request);
  if (!id) return null;
  const response = await answer(
    await request(`${API}/drive/v3/files/${id}?alt=media`, {
      headers: { authorization: `Bearer ${token}` },
    }),
    "read",
  );
  const size = Number(response.headers.get("content-length"));
  if (size > most) throw new DriveFailed("too large");
  const text = await response.text();
  if (text.length > most) throw new DriveFailed("too large");
  return text;
}

/**
 * Saves the backup: over the file that is there, or as a new one. A stray
 * second copy (two backups racing) is removed.
 */
export async function saveBackup(
  token: string,
  content: string,
  request: Request = fetch,
): Promise<void> {
  const [existing, ...extra] = await findBackups(token, request);
  const auth = { authorization: `Bearer ${token}` };
  if (existing) {
    await answer(
      await request(
        `${API}/upload/drive/v3/files/${existing}?uploadType=media`,
        {
          method: "PATCH",
          headers: { ...auth, "content-type": "application/json" },
          body: content,
        },
      ),
      "update",
    );
  } else {
    const edge = `continuum-${Math.random().toString(36).slice(2)}`;
    const meta = JSON.stringify({
      name: BACKUP_FILE,
      parents: ["appDataFolder"],
      mimeType: "application/json",
    });
    await answer(
      await request(`${API}/upload/drive/v3/files?uploadType=multipart`, {
        method: "POST",
        headers: {
          ...auth,
          "content-type": `multipart/related; boundary=${edge}`,
        },
        body:
          `--${edge}\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n` +
          `--${edge}\r\ncontent-type: application/json\r\n\r\n${content}\r\n--${edge}--`,
      }),
      "create",
    );
  }
  for (const id of extra) {
    await request(`${API}/drive/v3/files/${id}`, {
      method: "DELETE",
      headers: auth,
    }).catch(() => {});
  }
}

/** Deletes the backup from the folder: every copy there is. */
export async function deleteBackups(
  token: string,
  request: Request = fetch,
): Promise<number> {
  const ids = await findBackups(token, request);
  for (const id of ids) {
    await answer(
      await request(`${API}/drive/v3/files/${id}`, {
        method: "DELETE",
        headers: { authorization: `Bearer ${token}` },
      }),
      "delete",
    );
  }
  return ids.length;
}

/** Tells Google the app no longer has this access. */
export async function revokeAccess(
  token: string,
  request: Request = fetch,
): Promise<void> {
  await answer(
    await request("https://oauth2.googleapis.com/revoke", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token }),
    }),
    "revoke",
  );
}
