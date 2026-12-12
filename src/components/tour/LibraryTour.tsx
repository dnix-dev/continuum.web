"use client";

import { useEffect } from "react";
import { LIBRARY_TOUR_KEY, TOUR_KEY } from "./startTour";

/**
 * Shows the Library tour the first time that page opens. It waits for the
 * main tour, so the two never stack, and for any dialog to close.
 */
export function LibraryTour() {
  useEffect(() => {
    let skip = true;
    try {
      skip =
        localStorage.getItem(LIBRARY_TOUR_KEY) !== null ||
        localStorage.getItem(TOUR_KEY) === null;
    } catch {}
    if (skip) return;
    const timer = window.setTimeout(() => {
      if (document.querySelector("[aria-modal='true'], .driver-popover"))
        return;
      import("./startTour").then((tour) => tour.startLibraryTour());
    }, 900);
    return () => window.clearTimeout(timer);
  }, []);
  return null;
}
