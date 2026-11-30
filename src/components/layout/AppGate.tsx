"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/context/AuthProvider";
import { LibraryProvider } from "@/context/LibraryProvider";
import { ViewProvider } from "@/context/ViewProvider";
import { dummyGroups, dummyLibrary } from "@/data/dummy";
import { NEW_USER_ID } from "@/lib/fakeAuth";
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

  const isNew = user.id === NEW_USER_ID;

  return (
    <LibraryProvider
      initialItems={isNew ? [] : dummyLibrary}
      initialGroups={isNew ? {} : dummyGroups}
    >
      <ViewProvider>
        <AppShell />
      </ViewProvider>
    </LibraryProvider>
  );
}
