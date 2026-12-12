import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { SharedGroupView } from "@/components/share/SharedGroupView";
import { SHARED_LAYOUT_COOKIE } from "@/lib/layoutCookie";
import { auth } from "@/server/auth";
import { loadSharedGroup } from "@/server/sharing/shared";
import { loadTours } from "@/server/tours";

export const metadata: Metadata = {
  title: "Shared group · Continuum",
  robots: { index: false, follow: false },
};

export default async function SharePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  // Only people who are signed in can open a shared group.
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/");
  const { token } = await params;
  const group = await loadSharedGroup(token, session.user.id);
  // Unknown, or stopped by its owner: the same answer for both.
  if (!group) notFound();
  const saved = (await cookies()).get(SHARED_LAYOUT_COOKIE)?.value;
  const layout = saved === "list" || saved === "grid" ? saved : undefined;
  const tours = await loadTours(session.user.id);
  return (
    <SharedGroupView
      token={token}
      group={group}
      layout={layout}
      tours={tours}
    />
  );
}
