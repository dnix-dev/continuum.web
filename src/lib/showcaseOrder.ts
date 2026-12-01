import type { TrendingTitle } from "./landingData";
import { progressWords } from "./entries";

export type ShowcaseStatusKind = "done" | "watching" | "new";

const partWay = (title: TrendingTitle) =>
  title.released && Boolean(title.place);
const isRead = (title: TrendingTitle) =>
  progressWords(title.type).done === "read";

/** Takes from each in turn, then whatever is left. */
const alternate = <T>(first: T[], second: T[]) =>
  Array.from({ length: Math.max(first.length, second.length) }, (_, i) =>
    [first[i], second[i]].filter((one) => one !== undefined),
  ).flat();

/**
 * Part-way titles first, since where you left off is the point, and something
 * watched then something read, so both are seen at once. The rest keep their
 * order.
 */
export function showcaseOrder(titles: TrendingTitle[]) {
  const started = titles.filter(partWay);
  return [
    ...alternate(
      started.filter((title) => !isRead(title)),
      started.filter(isRead),
    ),
    ...titles.filter((title) => !partWay(title)),
  ];
}

/** The example status shown for a slide. */
export function showcaseStatus(
  title: TrendingTitle,
  index: number,
): ShowcaseStatusKind {
  // Nothing that isn't out yet can be shown as watched.
  if (!title.released) return "new";
  if (title.place) return "watching";
  // The others vary: mostly finished, now and then saved for later.
  return index % 3 === 2 ? "new" : "done";
}
