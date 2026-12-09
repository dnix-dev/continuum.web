import { useMemo, useState, type ReactNode } from "react";
import { BoldNames } from "@/components/ui/BoldNames";
import type { Notice } from "@/components/ui/toast/NoticeToast";
import { useLibrary } from "@/context/LibraryProvider";
import { entryLabel, progressWords } from "@/lib/entries";
import type { Entry, MediaItem } from "@/types/media";

/** Marks one entry from the group screen, with Undo. */
export function useQuickMark() {
  const { toggleWatched, restoreEntries } = useLibrary();
  const [notice, setNotice] = useState<{
    title: string;
    description: ReactNode;
    revert: () => void;
  }>();

  const mark = (item: MediaItem, entry: Entry) => {
    toggleWatched(item.id, entry.id);
    setNotice({
      title: `Marked as ${progressWords(item.type).Done}`,
      description: (
        <>
          <BoldNames names={[item.title]} /> · {entryLabel(item.type, entry)}
        </>
      ),
      // Also puts back when progress was last made, so the card returns.
      revert: () => restoreEntries(item.id, [entry], item.progressAt),
    });
  };

  const undo = () => {
    notice?.revert();
    setNotice(undefined);
  };

  // What to say: marked, with Undo. Rebuilt only when the notice is replaced.
  const toast = useMemo<Notice | undefined>(
    () =>
      notice && {
        variant: "success",
        title: notice.title,
        description: notice.description,
        action: {
          label: "Undo",
          onSelect: () => {
            notice.revert();
            setNotice(undefined);
          },
        },
      },
    [notice],
  );

  return { notice, toast, mark, undo, dismiss: () => setNotice(undefined) };
}
