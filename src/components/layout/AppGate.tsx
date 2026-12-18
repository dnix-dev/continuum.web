"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ImportedNotice } from "@/components/share/ImportedNotice";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthProvider";
import { LibraryProvider } from "@/context/LibraryProvider";
import { ViewProvider } from "@/context/ViewProvider";
import type { LibraryData } from "@/lib/libraryOps";
import { wantsToRate } from "@/lib/rateIntent";
import { AppShell } from "./AppShell";
import { AppSkeleton } from "./AppSkeleton";

const RELOADED_KEY = "continuum-reloaded";

/** Reloads for a mismatched page, but only once, so it can never loop. */
function reloadOnce() {
  try {
    if (sessionStorage.getItem(RELOADED_KEY)) return;
    sessionStorage.setItem(RELOADED_KEY, "1");
    window.location.reload();
  } catch {
    // Without storage there is no safe way to count, so leave it to the button.
  }
}

/** Shows the app to logged-in users and sends everyone else to `/`. */
export function AppGate({
  userId,
  library,
}: {
  /** Whose library the server sent. */
  userId: string;
  library: LibraryData;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const stale = Boolean(user) && user!.id !== userId;
  const matched = Boolean(user) && !stale;

  useEffect(() => {
    if (user === null) router.replace("/");
    // A cached page for someone else: fetch it again.
    if (stale) reloadOnce();
    if (matched) {
      try {
        sessionStorage.removeItem(RELOADED_KEY);
      } catch {}
    }
  }, [user, stale, matched, router]);

  // Signed in by way of Rate: open Settings, where the rating card is.
  useEffect(() => {
    if (matched && wantsToRate()) window.location.hash = "/settings";
  }, [matched]);

  if (stale) {
    return (
      <div
        role="alert"
        className="flex h-dvh flex-col items-center justify-center gap-4 p-6 text-center"
      >
        <p>This page is out of date. Reload it, or sign in again.</p>
        <Button onClick={() => window.location.reload()}>Reload</Button>
      </div>
    );
  }

  if (!user) return <AppSkeleton />;

  return (
    <LibraryProvider key={userId} initial={library}>
      <ViewProvider syncUrl>
        <AppShell />
        <ImportedNotice />
      </ViewProvider>
    </LibraryProvider>
  );
}
