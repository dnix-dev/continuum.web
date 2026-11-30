"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/context/AuthProvider";
import { LibraryProvider } from "@/context/LibraryProvider";
import { ViewProvider } from "@/context/ViewProvider";
import type { LibraryData } from "@/lib/libraryOps";
import { AppShell } from "./AppShell";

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

  useEffect(() => {
    if (user === null) router.replace("/");
    // A cached page for someone else: fetch it again.
    if (stale) window.location.reload();
  }, [user, stale, router]);

  if (!user || stale) {
    return (
      <div role="status" aria-label="Loading" className="flex h-dvh gap-4 p-4">
        <Skeleton className="hidden w-(--sidebar-w) lg:block" />
        <Skeleton className="flex-1" />
      </div>
    );
  }

  return (
    <LibraryProvider key={userId} initial={library}>
      <ViewProvider>
        <AppShell />
      </ViewProvider>
    </LibraryProvider>
  );
}
