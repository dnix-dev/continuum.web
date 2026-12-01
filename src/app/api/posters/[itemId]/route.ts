import { headers } from "next/headers";
import { auth } from "@/server/auth";
import { db } from "@/server/db";

const notFound = () => new Response(null, { status: 404 });

/** An uploaded poster, for its owner only. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ itemId: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return notFound();
  const { itemId } = await params;
  const poster = await db.itemPoster.findFirst({
    where: { itemId, item: { userId: session.user.id } },
  });
  if (!poster) return notFound();
  return new Response(new Uint8Array(poster.data), {
    headers: {
      "content-type": "image/jpeg",
      "x-content-type-options": "nosniff",
      // Private to this browser. A new upload gets a new address.
      "cache-control": "private, max-age=31536000, immutable",
    },
  });
}
