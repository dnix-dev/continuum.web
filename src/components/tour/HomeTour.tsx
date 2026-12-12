"use client";

import { useEffect } from "react";
import { HOME_TOUR_KEY, TOUR_KEY } from "./startTour";

/**
 * Shows the Home tour the first time the page has titles on it. It waits for
 * the main tour, so the two never stack, and for any dialog to close.
 */
export function HomeTour() {
  useEffect(() => {
    let skip = true;
    try {
      skip =
        localStorage.getItem(HOME_TOUR_KEY) !== null ||
        localStorage.getItem(TOUR_KEY) === null;
    } catch {}
    if (skip) return;
    const timer = window.setTimeout(() => {
      if (document.querySelector("[aria-modal='true'], .driver-popover"))
        return;
      import("./startTour").then((tour) => tour.startHomeTour());
    }, 900);
    return () => window.clearTimeout(timer);
  }, []);
  return null;
}
