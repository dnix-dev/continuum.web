import { headers } from "next/headers";
import { auth } from "@/server/auth";
import { sharedPoster } from "@/server/sharing/posters";

const notFound = () => new Response(null, { status: 404 });

/** A sharer's uploaded poster, only while the group is still shared. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string; itemId: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return notFound();
  const { token, itemId } = await params;
  const data = await sharedPoster(token, itemId);
  if (!data) return notFound();
  return new Response(new Uint8Array(data), {
    headers: {
      "content-type": "image/jpeg",
      "x-content-type-options": "nosniff",
      "cache-control": "private, no-store",
    },
  });
}
