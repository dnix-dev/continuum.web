import { finishedCount } from "@/lib/status";
import type { Entry } from "@/types/media";

export const RANGE_SIZE = 100;

export function toRanges(entries: Entry[]) {
  return Array.from(
    { length: Math.ceil(entries.length / RANGE_SIZE) },
    (_, i) => entries.slice(i * RANGE_SIZE, (i + 1) * RANGE_SIZE),
  );
}

export const watchedCount = (entries: Entry[], titleSkipped = false) =>
  `${titleSkipped ? entries.length : finishedCount(entries)}/${entries.length}`;
