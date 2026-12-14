import type { GroupKind, SeriesOrder } from "@/lib/libraryOps";

export const KIND_WORDS: Record<GroupKind, string> = {
  series: "Series",
  recommendations: "Recommendations",
};

/** The line over a shared group's name: its type, then its order or that it is ranked. */
export function kindLine(
  kind: GroupKind,
  options: { order?: SeriesOrder; ranked?: boolean } = {},
): string {
  if (kind === "series") {
    return options.order
      ? `${KIND_WORDS.series} · ${ORDER_WORDS[options.order]}`
      : KIND_WORDS.series;
  }
  return options.ranked
    ? `${KIND_WORDS.recommendations} · Ranked`
    : KIND_WORDS.recommendations;
}

export const ORDER_WORDS: Record<SeriesOrder, string> = {
  release: "Release order",
  timeline: "Timeline order",
  custom: "Own order",
};
