"use client";

import { useEffect } from "react";
import { SHARED_TOUR_KEY } from "./startTour";

/**
 * Shows the shared group tour the first time someone opens a shared link. It
 * doesn't wait for the main tour: this page is reached from outside the app.
 */
export function SharedTour() {
  useEffect(() => {
    let skip = true;
    try {
      skip = localStorage.getItem(SHARED_TOUR_KEY) !== null;
    } catch {}
    if (skip) return;
    const timer = window.setTimeout(() => {
      if (document.querySelector("[aria-modal='true'], .driver-popover"))
        return;
      import("./startTour").then((tour) => tour.startSharedTour());
    }, 900);
    return () => window.clearTimeout(timer);
  }, []);
  return null;
}
