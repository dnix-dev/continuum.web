"use client";

import { useState, type ReactNode } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { progressWords, rowTitle } from "@/lib/entries";
import { isFinished } from "@/lib/status";
import type { Entry, MediaType } from "@/types/media";
import { useEntryEditing } from "./EntryEditing";

/**
 * A skipped entry asks to be unskipped, and unmarking one always asks first, so a stray tap loses nothing; marking
 * one does not. Returns the toggle to hand down and the dialog to show.
 */
export function useUnmarkConfirm(
  type: MediaType,
  scope: Entry[],
  onToggle: (entryId: string) => void,
) {
  const editing = useEntryEditing();
  const all = editing?.all ?? scope;
  const finished = all.length > 0 && all.every(isFinished);
  const [unmarking, setUnmarking] = useState<Entry | null>(null);
  const [unskipping, setUnskipping] = useState<Entry | null>(null);
  const { done } = progressWords(type);

  const toggle = (entryId: string) => {
    const entry = all.find((one) => one.id === entryId);
    if (entry?.watched) setUnmarking(entry);
    // Skipped, on its own or with its title: unskip before marking.
    else if (entry && (entry.skipped || editing?.titleSkipped))
      setUnskipping(entry);
    else onToggle(entryId);
  };

  const unmarkDialog: ReactNode = unmarking && (
    <ConfirmDialog
      title={`Mark as not ${done}?`}
      message={`“${rowTitle(type, unmarking)}” will be unmarked${
        // It also un-finishes a title that was finished.
        finished ? ", so it will no longer be finished" : ""
      }.`}
      confirmLabel="Unmark"
      destructive={false}
      onConfirm={() => {
        onToggle(unmarking.id);
        setUnmarking(null);
      }}
      onCancel={() => setUnmarking(null)}
    />
  );

  const unskipDialog: ReactNode = unskipping && editing && (
    <ConfirmDialog
      title="Unskip first?"
      message={`${
        editing.titleSkipped ? "This title" : `“${rowTitle(type, unskipping)}”`
      } is skipped. Unskip it before marking it ${done}.`}
      confirmLabel="Unskip"
      destructive={false}
      onConfirm={() => {
        if (editing.titleSkipped) editing.unskipTitle();
        else editing.skip(unskipping, false);
        setUnskipping(null);
      }}
      onCancel={() => setUnskipping(null)}
    />
  );
  const dialog: ReactNode = unmarkDialog || unskipDialog;

  return { toggle, dialog };
}
