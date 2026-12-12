"use client";

import { useTourOnce } from "./useTourOnce";

/** The Monthly tour, the first time that page opens. */
export function MonthlyTour() {
  useTourOnce("monthly", 900, (tours) => tours.startMonthlyTour());
  return null;
}
