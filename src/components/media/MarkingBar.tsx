import { Button } from "@/components/ui/Button";
import { NoticeBar } from "@/components/ui/NoticeBar";
import { progressWords, unitName } from "@/lib/entries";
import type { MediaType } from "@/types/media";
import type { useMarking } from "./useMarking";

/** The catch-up offer, or Undo. */
export function MarkingBar({
  type,
  marking: { notice, earlier, mark, undo, dismiss },
}: {
  type: MediaType;
  marking: ReturnType<typeof useMarking>;
}) {
  const offering = notice?.kind === "offer" && earlier.length > 0;
  const { done } = progressWords(type);
  const message = offering
    ? `Also mark the ${earlier.length} ${unitName(type, earlier.length)} before it as ${done}?`
    : notice?.kind === "undo"
      ? notice.message
      : undefined;

  return (
    <NoticeBar
      message={message}
      onDismiss={dismiss}
      action={
        offering ? (
          <Button onClick={() => mark(earlier, true)}>Mark all</Button>
        ) : (
          <Button variant="secondary" onClick={undo}>
            Undo
          </Button>
        )
      }
    />
  );
}
