"use client";

import { useEffect } from "react";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { useLibrary } from "@/context/LibraryProvider";
import { FAILED, OFFLINE } from "@/context/saveQueue";

// The two messages the save queue gives, split into a title and a second line.
const WORDS: Record<string, { title: string; description: string }> = {
  [FAILED]: {
    title: "That change couldn't be saved",
    description: "It was undone. Please try again.",
  },
  [OFFLINE]: {
    title: "Couldn't save",
    description: "Check your connection, then refresh.",
  },
};

/** Says a change wasn't saved, as an error toast that stays until dismissed. */
export function SaveError() {
  const { saveError, dismissSaveError } = useLibrary();
  const { show, dismiss } = useToast();

  useEffect(() => {
    if (!saveError) return;
    const words = WORDS[saveError] ?? { title: saveError };
    const id = show({
      id: "save-error",
      variant: "error",
      ...words,
      onClose: dismissSaveError,
    });
    return () => dismiss(id);
  }, [saveError, dismissSaveError, show, dismiss]);

  return null;
}
