"use client";

import { useEffect } from "react";
import { TOUR_KEY } from "./startTour";

/**
 * Shows the tour once to someone new, a moment after the app opens: not when
 * it was seen already, when storage is blocked (it would show every visit), or
 * when something else (a dialog) is already open.
 */
export function FirstVisitTour() {
  useEffect(() => {
    let seen = true;
    try {
      seen = localStorage.getItem(TOUR_KEY) !== null;
    } catch {}
    if (seen) return;
    const timer = window.setTimeout(() => {
      if (document.querySelector("[aria-modal='true']")) return;
      // Loaded now, so the tour costs nothing for everyone who has seen it.
      import("./startTour").then((tour) => tour.startTour());
    }, 1500);
    return () => window.clearTimeout(timer);
  }, []);
  return null;
}
