import { adminId } from "@/server/admin/access";
import { db } from "@/server/db";

const notFound = () => new Response(null, { status: 404 });

/** An account's uploaded picture, for admins only. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ userId: string }> },
) {
  if (!(await adminId())) return notFound();
  const avatar = await db.userAvatar.findUnique({
    where: { userId: (await params).userId },
  });
  if (!avatar) return notFound();
  return new Response(new Uint8Array(avatar.data), {
    headers: {
      "content-type": "image/jpeg",
      "x-content-type-options": "nosniff",
      "cache-control": "private, no-store",
    },
  });
}
