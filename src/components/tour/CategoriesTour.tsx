"use client";

import { useEffect } from "react";
import { CATEGORIES_TOUR_KEY, TOUR_KEY } from "./startTour";

/**
 * Shows the Categories tour the first time that page opens. It waits for the
 * main tour, so the two never stack, and for any dialog to close.
 */
export function CategoriesTour() {
  useEffect(() => {
    let skip = true;
    try {
      skip =
        localStorage.getItem(CATEGORIES_TOUR_KEY) !== null ||
        localStorage.getItem(TOUR_KEY) === null;
    } catch {}
    if (skip) return;
    const timer = window.setTimeout(() => {
      if (document.querySelector("[aria-modal='true'], .driver-popover"))
        return;
      import("./startTour").then((tour) => tour.startCategoriesTour());
    }, 900);
    return () => window.clearTimeout(timer);
  }, []);
  return null;
}
