"use client";

import { useTourOnce } from "./useTourOnce";

/** The Library tour, the first time that page opens. */
export function LibraryTour() {
  useTourOnce("library", 900, (tours) => tours.startLibraryTour());
  return null;
}
