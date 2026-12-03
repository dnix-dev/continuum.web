import { getLastWatched } from "@/lib/entries";
import { typeInfo } from "@/lib/mediaTypes";
import { STATUS_LABEL, statusOf } from "@/lib/status";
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
  if (statusOf(item.entries) === "done")
    return { text: STATUS_LABEL.done, done: true };
  const last = getLastWatched(item);
  const unit = typeInfo(item.type).unit;
  if (last?.number !== undefined && unit === "chapter")
    return { text: `Ch. ${number(last.number)}`, done: false };
  if (last?.number !== undefined && unit === "episode")
    return { text: `Ep. ${number(last.number)}`, done: false };
  const watched = item.entries.filter((entry) => entry.watched).length;
  return { text: `${watched} of ${item.entries.length}`, done: false };
}
