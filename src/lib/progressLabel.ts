import { getLastWatched } from "@/lib/entries";
import { typeInfo } from "@/lib/mediaTypes";
import { finishedCount, ENTRY_STATUS_LABEL, titleStatus } from "@/lib/status";
import type { MediaItem } from "@/types/media";

const number = (value: number) => String(Number(value.toFixed(2)));

/**
 * Where a title stands, in a few characters for a pill: "Done" once all
 * of it is done, otherwise "Ch. 19" or "Ep. 3" for the furthest one marked,
 * and "2 of 9" for films and anything without numbered parts.
 */
export function progressLabel(item: MediaItem): {
  text: string;
  done: boolean;
} {
  const status = titleStatus(item);
  if (status === "done" || status === "skipped")
    return { text: ENTRY_STATUS_LABEL[status], done: true };
  const last = getLastWatched(item);
  const unit = typeInfo(item.type).unit;
  if (last?.number !== undefined && unit === "chapter")
    return { text: `Ch. ${number(last.number)}`, done: false };
  if (last?.number !== undefined && unit === "episode")
    return { text: `Ep. ${number(last.number)}`, done: false };
  const finished = finishedCount(item.entries);
  return { text: `${finished} of ${item.entries.length}`, done: false };
}
