"use client";

import { useTourOnce } from "./useTourOnce";

/** The list tour, the first time a list is opened. */
export function ListTour() {
  useTourOnce("list", 900, (tours) => tours.startListTour());
  return null;
}
