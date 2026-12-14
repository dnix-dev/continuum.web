import type { GroupKind, SeriesOrder } from "@/lib/libraryOps";

export const KIND_WORDS: Record<GroupKind, string> = {
  series: "Series",
  recommendations: "Recommendations",
};

export const ORDER_WORDS: Record<SeriesOrder, string> = {
  release: "Release order",
  timeline: "Timeline order",
  custom: "Own order",
};
