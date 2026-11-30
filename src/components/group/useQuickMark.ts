import { useState } from "react";
import { useLibrary } from "@/context/LibraryProvider";
import { entryLabel, progressWords } from "@/lib/entries";
import type { Entry, MediaItem } from "@/types/media";

/** Marks one entry from the group screen, with Undo. */
export function useQuickMark() {
  const { toggleWatched, restoreEntries } = useLibrary();
  const [notice, setNotice] = useState<{
    message: string;
    revert: () => void;
  }>();

  const mark = (item: MediaItem, entry: Entry) => {
    toggleWatched(item.id, entry.id);
    setNotice({
      message: `Marked ${entryLabel(item.type, entry)} ${progressWords(item.type).done}`,
      // Also puts back when progress was last made, so the card returns.
      revert: () => restoreEntries(item.id, [entry], item.progressAt),
    });
  };

  const undo = () => {
    notice?.revert();
    setNotice(undefined);
  };

  return { notice, mark, undo, dismiss: () => setNotice(undefined) };
}
