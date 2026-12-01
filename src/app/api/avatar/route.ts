import { headers } from "next/headers";
import { auth } from "@/server/auth";
import { db } from "@/server/db";

const notFound = () => new Response(null, { status: 404 });

/** Your own uploaded picture; there is no way to ask for anyone else's. */
export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return notFound();
  const avatar = await db.userAvatar.findUnique({
    where: { userId: session.user.id },
  });
  if (!avatar) return notFound();
  return new Response(new Uint8Array(avatar.data), {
    headers: {
      "content-type": "image/jpeg",
      "x-content-type-options": "nosniff",
      // Not stored: the same address serves whoever is signed in.
      "cache-control": "private, no-store",
    },
  });
}
