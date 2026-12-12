"use client";

import { useTourOnce } from "./useTourOnce";

/** The Home tour, the first time the page has titles on it. */
export function HomeTour() {
  useTourOnce("home", 900, (tours) => tours.startHomeTour());
  return null;
}
