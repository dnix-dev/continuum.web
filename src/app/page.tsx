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
  title: "Continuum: track where you left off in shows, movies, manga, novels, books and etc.",
  path: "/",
});

// Read at request time, so building the app needs no database or network.
export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ deleted?: string; country?: string }>;
}) {
  // Someone signed in goes straight to the app, rather than seeing this page
  // first and being moved on once the browser knows who they are.
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) redirect("/app");
  const { deleted, country: asked } = await searchParams;
  // Vercel says where the request came from, by country only. While developing
  // there is no such header, so ?country=US stands in for it.
  const header = (await headers()).get("x-vercel-ip-country");
  const guess =
    header ?? (process.env.NODE_ENV === "production" ? null : asked);
  const country = /^[A-Za-z]{2}$/.test(guess ?? "")
    ? guess!.toUpperCase()
    : undefined;
  return (
    <>
      <LandingPage
        data={await landingData(country)}
        google={Boolean(googleKeys)}
      />
      {deleted && <DeletedNotice />}
    </>
  );
}
