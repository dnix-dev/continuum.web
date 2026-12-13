// Called once a day by the host (see vercel.json).
import { createHash, timingSafeEqual } from "node:crypto";
import { removeExpiredDemos } from "@/server/demo";
import { backUpAllToDrive } from "@/server/driveBackup";
import { dropUnused, refreshOldest } from "@/server/search/catalog";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const PER_DAY = 25;

const digest = (value: string) => createHash("sha256").update(value).digest();

/** Only the host knows the secret; without one set, nobody gets in. */
function permitted(request: Request) {
  const secret = process.env.CRON_SECRET;
  const given = request.headers.get("authorization") ?? "";
  return (
    Boolean(secret) &&
    timingSafeEqual(digest(given), digest(`Bearer ${secret}`))
  );
}

export async function GET(request: Request) {
  if (!permitted(request)) return new Response(null, { status: 401 });
  const refreshed = await refreshOldest(PER_DAY);
  return Response.json({
    refreshed,
    unusedRemoved: await dropUnused(),
    demosRemoved: await removeExpiredDemos(),
    driveBackups: await backUpAllToDrive(),
  });
}
