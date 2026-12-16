"use client";

import { useState, type ReactNode } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { progressWords, unitName } from "@/lib/entries";
import { isFinished } from "@/lib/status";
import type { Entry, MediaItem } from "@/types/media";

/** Marking all leaves the skipped ones skipped. */
const changes = (entry: Entry, watched: boolean) =>
  watched ? !isFinished(entry) : entry.watched;

/**
 * Marking or unmarking several entries at once asks first, at every width.
 * `request` opens the question; `mark` runs only once it is confirmed.
 */
export function useConfirmedMark(
  item: MediaItem,
  mark: (entries: Entry[], watched: boolean) => void,
) {
  const [pending, setPending] = useState<{
    entries: Entry[];
    watched: boolean;
  } | null>(null);
  const { done } = progressWords(item.type);

  const request = (entries: Entry[], watched: boolean) => {
    // Nothing would change, so there is nothing to ask about.
    if (!entries.some((entry) => changes(entry, watched))) return;
    setPending({ entries, watched });
  };

  const count = pending
    ? pending.entries.filter((entry) => changes(entry, pending.watched)).length
    : 0;
  const unit = unitName(item.type, count);
  const verb = pending?.watched ? done : `un${done}`;

  const dialog: ReactNode = pending && (
    <ConfirmDialog
      title={`${pending.watched ? "Mark" : "Unmark"} ${count} ${unit} ${verb}?`}
      message={`${item.title}: ${count} ${unit} will be ${verb}.`}
      confirmLabel={pending.watched ? "Mark" : "Unmark"}
      destructive={false}
      onConfirm={() => {
        mark(pending.entries, pending.watched);
        setPending(null);
      }}
      onCancel={() => setPending(null)}
    />
  );

  return { request, dialog };
}
