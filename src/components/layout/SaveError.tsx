"use client";

import { CloseIcon } from "@/components/ui/icons";
import { IconButton } from "@/components/ui/IconButton";
import { useLibrary } from "@/context/LibraryProvider";

export function SaveError() {
  const { saveError, dismissSaveError } = useLibrary();
  if (!saveError) return null;

  return (
    <div
      role="alert"
      className="fixed top-[max(0.75rem,env(safe-area-inset-top))] left-1/2 z-30 flex w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 items-center gap-2 rounded-lg border border-danger bg-raised p-2 pl-4 shadow-lg"
    >
      <p className="min-w-0 flex-1 text-caption font-medium">{saveError}</p>
      <IconButton label="Dismiss" onClick={dismissSaveError}>
        <CloseIcon />
      </IconButton>
    </div>
  );
}
