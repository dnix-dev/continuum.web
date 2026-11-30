"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/context/AuthProvider";
import { LibraryProvider } from "@/context/LibraryProvider";
import { ViewProvider } from "@/context/ViewProvider";
import { dummyGroups, dummyLibrary, dummyUser } from "@/data/dummy";
import { AppShell } from "./AppShell";

/** Shows the app to logged-in users and sends everyone else to `/`. */
export function AppGate() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user === null) router.replace("/");
  }, [user, router]);

  if (!user) {
    return (
      <div role="status" aria-label="Loading" className="flex h-dvh gap-4 p-4">
        <Skeleton className="hidden w-(--sidebar-w) lg:block" />
        <Skeleton className="flex-1" />
      </div>
    );
  }

  // Until saving is built (step 4), only the sample account sees sample titles.
  const isSample = user.email === dummyUser.email;

  return (
    <LibraryProvider
      initialItems={isSample ? dummyLibrary : []}
      initialGroups={isSample ? dummyGroups : {}}
    >
      <ViewProvider>
        <AppShell />
      </ViewProvider>
    </LibraryProvider>
  );
}
