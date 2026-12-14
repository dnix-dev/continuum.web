"use client";

import { useTourOnce } from "./useTourOnce";

/** The Add page tour, the first time that page opens. */
export function AddTour() {
  useTourOnce("add", 900, (tours) => tours.startAddTour());
  return null;
}
