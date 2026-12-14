import { gunzipSync } from "node:zlib";
import { headers } from "next/headers";
import { backupName, MAX_PACKED, MAX_UNPACKED } from "@/lib/backup";
import { allowed } from "@/server/allowed";
import { auth } from "@/server/auth";
import { buildBackup } from "@/server/library/backup";
import { answer, restoreAnswer } from "@/server/library/restoreAnswer";

// A large file may need titles fetched from their sources.
export const maxDuration = 300;

/** The signed-in user's backup, as a file to save. */
export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return new Response(null, { status: 404 });
  const now = new Date();
  const offset = Number(new URL(request.url).searchParams.get("offset"));
  const backup = await buildBackup(session.user.id, now);
  // Streamed, so a large library isn't held to the size of a plain response.
  return new Response(new Blob([JSON.stringify(backup)]).stream(), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="${backupName(now, offset)}"`,
      "x-content-type-options": "nosniff",
      "cache-control": "private, no-store",
    },
  });
}

/** Whether this request was made by this site's own pages. */
function sameOrigin(request: Request, host: string | null) {
  const origin = request.headers.get("origin");
  return Boolean(origin && host && URL.parse(origin)?.host === host);
}

/**
 * Takes a packed backup file. With `?mode=restore` it is added to the library;
 * otherwise it only says what that would add.
 */
export async function POST(request: Request) {
  const incoming = await headers();
  const session = await auth.api.getSession({ headers: incoming });
  if (
    !session ||
    request.headers.get("content-type") !== "application/gzip" ||
    !sameOrigin(request, incoming.get("host"))
  ) {
    return new Response(null, { status: 404 });
  }
  if (!(await allowed(session.user.id, "restore"))) {
    return answer({ ok: false, reason: "limited" }, 429);
  }
  const tooBig = () => answer({ ok: false, reason: "too-big" }, 413);
  if (Number(request.headers.get("content-length")) > MAX_PACKED) {
    return tooBig();
  }
  const packed = new Uint8Array(await request.arrayBuffer());
  if (packed.length > MAX_PACKED) return tooBig();
  const { searchParams } = new URL(request.url);
  return restoreAnswer(session.user.id, searchParams.get("mode"), () =>
    JSON.parse(
      gunzipSync(packed, { maxOutputLength: MAX_UNPACKED }).toString("utf8"),
    ),
  );
}
