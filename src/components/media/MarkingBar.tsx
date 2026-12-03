import { useMemo } from "react";
import { NoticeToast, type Notice } from "@/components/ui/toast/NoticeToast";
import { progressWords, unitName } from "@/lib/entries";
import type { MediaType } from "@/types/media";
import type { useMarking } from "./useMarking";

/** The catch-up offer, or Undo, said as a toast. */
export function MarkingBar({
  type,
  marking: { notice, earlier, mark, undo, dismiss },
}: {
  type: MediaType;
  marking: ReturnType<typeof useMarking>;
}) {
  const { done } = progressWords(type);
  const count = earlier.length;

  const toast = useMemo<Notice | undefined>(() => {
    if (notice?.kind === "offer" && count > 0) {
      return {
        variant: "info",
        title: `Mark the ${count} earlier ${unitName(type, count)} too?`,
        description: `They aren't ${done} yet`,
        // An offer, so it waits a little longer than a plain message.
        duration: 8000,
        action: { label: "Mark all", onSelect: () => mark(earlier, true) },
      };
    }
    if (notice?.kind === "undo") {
      return {
        variant: notice.deleted ? "undo" : "success",
        title: notice.title,
        description: notice.description,
        action: {
          label: "Undo",
          onSelect: undo,
        },
        then: notice.restored ? { title: notice.restored } : undefined,
      };
    }
    return undefined;
    // `earlier` is worked out afresh each time; the notice and its count say when it changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notice, count]);

  return <NoticeToast notice={toast} onDismiss={dismiss} />;
}
