import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { DeletedNotice } from "@/components/landing/DeletedNotice";
import { LandingPage } from "@/components/landing/LandingPage";
import { pageMeta } from "@/lib/pageMeta";
import { auth } from "@/server/auth";
import { googleKeys } from "@/server/google";
import { landingData } from "@/server/landing";

export const metadata: Metadata = pageMeta({
  title: "Continuum",
  path: "/",
});

// Read at request time, so building the app needs no database or network.
export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ deleted?: string }>;
}) {
  // Someone signed in goes straight to the app, rather than seeing this page
  // first and being moved on once the browser knows who they are.
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) redirect("/app");
  const { deleted } = await searchParams;
  return (
    <>
      <LandingPage data={await landingData()} google={Boolean(googleKeys)} />
      {deleted && <DeletedNotice />}
    </>
  );
}
