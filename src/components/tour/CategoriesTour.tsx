"use client";

import { useTourOnce } from "./useTourOnce";

/** The Categories tour, the first time that page opens. */
export function CategoriesTour() {
  useTourOnce("categories", 900, (tours) => tours.startCategoriesTour());
  return null;
}
