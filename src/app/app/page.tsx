import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AppGate } from "@/components/layout/AppGate";
import { auth } from "@/server/auth";

export const metadata: Metadata = { title: "Dashboard · Continuum" };

export default async function AppPage() {
  // Checked on the server, so the app is never sent to a logged-out visitor.
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/");
  return <AppGate />;
}
