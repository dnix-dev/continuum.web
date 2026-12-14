"use client";

import type { TitleKind } from "./startTour";
import { useTourOnce } from "./useTourOnce";

/** The title tour, the first time a series, anime, movie or reading title opens. */
export function TitleTour({ kind }: { kind: TitleKind }) {
  useTourOnce("title", 1000, (tours) => tours.startTitleTour(kind), {
    again: kind,
  });
  return null;
}
