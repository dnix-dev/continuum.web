"use client";

import { useState, type ReactNode } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { progressWords, rowTitle } from "@/lib/entries";
import type { Entry, MediaType } from "@/types/media";
import { useEntryEditing } from "./EntryEditing";

/**
 * Unmarking one entry of a finished title asks first, since it un-finishes the
 * whole title. Returns the toggle to hand down and the dialog to show.
 */
export function useUnmarkConfirm(
  type: MediaType,
  scope: Entry[],
  onToggle: (entryId: string) => void,
) {
  const all = useEntryEditing()?.all ?? scope;
  const finished = all.length > 0 && all.every((entry) => entry.watched);
  const [unmarking, setUnmarking] = useState<Entry | null>(null);
  const { done } = progressWords(type);

  const toggle = (entryId: string) => {
    const entry = all.find((one) => one.id === entryId);
    if (finished && entry?.watched) setUnmarking(entry);
    else onToggle(entryId);
  };

  const dialog: ReactNode = unmarking && (
    <ConfirmDialog
      title={`Mark as not ${done}?`}
      message={`“${rowTitle(type, unmarking)}” will be unmarked, so it will no longer be finished.`}
      confirmLabel="Unmark"
      destructive={false}
      onConfirm={() => {
        onToggle(unmarking.id);
        setUnmarking(null);
      }}
      onCancel={() => setUnmarking(null)}
    />
  );

  return { toggle, dialog };
}
