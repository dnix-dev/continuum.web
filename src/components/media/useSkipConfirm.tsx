"use client";

import { useState, type ReactNode } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { progressWords } from "@/lib/entries";
import { skipSummary } from "@/lib/skipSummary";
import { isFinished } from "@/lib/status";
import type { MediaItem } from "@/types/media";

/**
 * Skipping a title with many entries asks first, as it passes over all of them
 * at once. A movie, and unskipping, go straight through.
 */
export function useSkipConfirm(
  run: (items: MediaItem[], skipped: boolean) => void,
) {
  const [pending, setPending] = useState<MediaItem[] | null>(null);

  /** Returns whether it stopped to ask. */
  const request = (items: MediaItem[], skipped: boolean) => {
    const asks = skipped && items.some((item) => item.type !== "movie");
    if (asks) setPending(items);
    else run(items, skipped);
    return asks;
  };

  const message = (items: MediaItem[]) => {
    if (items.length > 1) {
      return "Everything in them that you haven't watched or read will be skipped. What you have stays, and you can unskip anytime.";
    }
    const [item] = items;
    const { done } = progressWords(item.type);
    const left = item.entries.filter((entry) => !isFinished(entry));
    return `${skipSummary(item.type, item.entries, left)} What you have ${done} stays, and you can unskip anytime.`;
  };

  const dialog: ReactNode = pending && (
    <ConfirmDialog
      title={
        pending.length > 1
          ? `Skip ${pending.length} titles?`
          : `Skip “${pending[0].title}”?`
      }
      message={message(pending)}
      confirmLabel="Skip"
      destructive={false}
      onConfirm={() => {
        run(pending, true);
        setPending(null);
      }}
      onCancel={() => setPending(null)}
    />
  );

  return { request, dialog };
}
