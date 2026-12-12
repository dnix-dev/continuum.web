"use client";

import { useEffect } from "react";
import { SEARCH_TOUR_KEY, TOUR_KEY } from "./startTour";

/**
 * Shows the library search tour the first time the desktop search box is
 * clicked into. It waits for the main tour, and stays out of any dialog.
 * Phones are covered by the main tour, as their search is a panel.
 */
export function SearchTour() {
  useEffect(() => {
    let timer = 0;
    const onFocus = (event: FocusEvent) => {
      const box = document.querySelector("[data-tour='search']");
      if (
        !box ||
        !(event.target instanceof Node) ||
        !box.contains(event.target)
      )
        return;
      try {
        if (
          localStorage.getItem(SEARCH_TOUR_KEY) !== null ||
          localStorage.getItem(TOUR_KEY) === null
        )
          return;
      } catch {
        return;
      }
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (document.querySelector("[aria-modal='true'], .driver-popover"))
          return;
        import("./startTour").then((tour) => tour.startSearchTour());
      }, 400);
    };
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("focusin", onFocus);
      window.clearTimeout(timer);
    };
  }, []);
  return null;
}
