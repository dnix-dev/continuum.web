import { useState } from "react";
import { useLibrary } from "@/context/LibraryProvider";
import { entryLabel, progressWords, rowTitle, unitName } from "@/lib/entries";
import type { Entry, MediaItem } from "@/types/media";

export type Notice =
  | { kind: "offer"; entryId: string }
  | {
      kind: "undo";
      /** Marked something, or deleted it: the toast looks different. */
      deleted?: boolean;
      title: string;
      description?: string;
      /** What to say once Undo is pressed. */
      restored?: string;
      revert: () => void;
    };

/** Unwatched entries that come earlier in release order. */
function unwatchedBefore({ entries }: MediaItem, entryId: string) {
  const index = entries.findIndex((entry) => entry.id === entryId);
  return entries.slice(0, Math.max(index, 0)).filter((entry) => !entry.watched);
}

/** Marking and deleting entries of one title, with a one-step undo. */
export function useMarking(item: MediaItem) {
  const {
    toggleWatched,
    setWatched,
    restoreEntries,
    removeEntry,
    insertEntry,
  } = useLibrary();
  const [notice, setNotice] = useState<Notice | null>(null);

  const toggle = (entryId: string) => {
    const marking = !item.entries.find((entry) => entry.id === entryId)
      ?.watched;
    toggleWatched(item.id, entryId);
    // Only offered; earlier entries are never marked automatically.
    setNotice(
      marking && unwatchedBefore(item, entryId).length
        ? { kind: "offer", entryId }
        : null,
    );
  };

  const mark = (entries: Entry[], watched: boolean) => {
    const previous = entries.filter((entry) => entry.watched !== watched);
    if (!previous.length) return;
    setWatched(
      item.id,
      previous.map((entry) => entry.id),
      watched,
    );
    const { done } = progressWords(item.type);
    setNotice({
      kind: "undo",
      revert: () => restoreEntries(item.id, previous, item.progressAt),
      title: `Marked ${previous.length} ${unitName(item.type, previous.length)} ${watched ? done : `un${done}`}`,
      description: item.title,
    });
  };

  /** The "Mark watched" button: one entry, with Undo rather than an offer. */
  const markNext = (entry: Entry) => {
    toggleWatched(item.id, entry.id);
    setNotice({
      kind: "undo",
      title: `Marked as ${progressWords(item.type).Done}`,
      description: `${item.title} · ${entryLabel(item.type, entry)}`,
      revert: () => restoreEntries(item.id, [entry], item.progressAt),
    });
  };

  const remove = (entry: Entry) => {
    const index = item.entries.findIndex((other) => other.id === entry.id);
    removeEntry(item.id, entry.id);
    setNotice({
      kind: "undo",
      deleted: true,
      title: `Deleted ${rowTitle(item.type, entry)}`,
      description: "Removed from your library",
      restored: `Restored ${rowTitle(item.type, entry)}`,
      revert: () => insertEntry(item.id, entry, index),
    });
  };

  const undo = () => {
    if (notice?.kind === "undo") notice.revert();
    setNotice(null);
  };

  const earlier =
    notice?.kind === "offer" ? unwatchedBefore(item, notice.entryId) : [];

  return {
    notice,
    earlier,
    toggle,
    mark,
    markNext,
    remove,
    undo,
    dismiss: () => setNotice(null),
  };
}
