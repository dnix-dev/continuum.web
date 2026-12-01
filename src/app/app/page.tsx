import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { AppGate } from "@/components/layout/AppGate";
import { auth } from "@/server/auth";
import { loadLibrary } from "@/server/library/load";
import { refreshStale } from "@/server/search/catalog";

export const metadata: Metadata = { title: "Dashboard · Continuum" };

export default async function AppPage() {
  // Checked on the server, so the app is never sent to a logged-out visitor.
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/");
  const { id } = session.user;
  // New episodes are fetched once the page is on its way; they show next time.
  after(() => refreshStale(id));
  return <AppGate userId={id} library={await loadLibrary(id)} />;
}
