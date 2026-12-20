import { useMemo } from "react";
import { NoticeToast, type Notice } from "@/components/ui/toast/NoticeToast";
import { progressWords, unitName } from "@/lib/entries";
import type { MediaType } from "@/types/media";
import type { useMarking } from "./useMarking";

/** The catch-up offer, or Undo, said as a toast. */
export function MarkingBar({
  type,
  marking: { notice, offered, tickedAt, mark, undo, dismiss },
}: {
  type: MediaType;
  marking: ReturnType<typeof useMarking>;
}) {
  const { done, Done } = progressWords(type);
  const count = offered.length;

  const toast = useMemo<Notice | undefined>(() => {
    if (notice?.kind === "offer" && count > 0) {
      const { watched } = notice;
      return {
        variant: "info",
        title: watched
          ? `Mark the ${count} earlier ${unitName(type, count)} too?`
          : `Unmark the ${count} later ${unitName(type, count)} too?`,
        description: watched
          ? `They aren't ${done} yet`
          : `They're ${done} too`,
        // An offer, so it waits a little longer than a plain message.
        duration: 8000,
        // Marking asks when, as that decides what Monthly counts.
        action: {
          label: watched ? `${Done} today` : "Unmark all",
          onSelect: () =>
            mark(offered, watched, watched ? tickedAt : undefined),
        },
        secondary: watched
          ? { label: "Earlier", onSelect: () => mark(offered, true, false) }
          : undefined,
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
    // `offered` is worked out afresh each time; the notice and its count say when it changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notice, count]);

  return <NoticeToast notice={toast} onDismiss={dismiss} />;
}
