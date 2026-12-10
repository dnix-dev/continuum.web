// Who may use /admin. Read from the database on every request, so taking the
// flag away works at once.
import { headers } from "next/headers";
import { auth } from "@/server/auth";
import { db } from "@/server/db";

/** The signed-in admin's id, or `null` for everyone else. */
export async function adminId(): Promise<string | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { isAdmin: true },
  });
  return user?.isAdmin ? session.user.id : null;
}
