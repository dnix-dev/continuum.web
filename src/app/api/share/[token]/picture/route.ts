import { headers } from "next/headers";
import { auth } from "@/server/auth";
import { sharedPicture } from "@/server/sharing/shared";

const notFound = () => new Response(null, { status: 404 });

/** The sharer's own uploaded picture, only while the group is still shared. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return notFound();
  const data = await sharedPicture((await params).token);
  if (!data) return notFound();
  return new Response(new Uint8Array(data), {
    headers: {
      "content-type": "image/jpeg",
      "x-content-type-options": "nosniff",
      "cache-control": "private, no-store",
    },
  });
}
