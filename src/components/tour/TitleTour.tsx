"use client";

import { useEffect } from "react";
import { TITLE_TOUR_KEY, TOUR_KEY } from "./startTour";

/**
 * Shows the title tour the first time a TV series, anime or movie opens. It
 * waits for the main tour, so the two never stack, and for any dialog to close.
 */
export function TitleTour({ movie }: { movie: boolean }) {
  useEffect(() => {
    let skip = true;
    try {
      skip =
        localStorage.getItem(TITLE_TOUR_KEY) !== null ||
        localStorage.getItem(TOUR_KEY) === null;
    } catch {}
    if (skip) return;
    const timer = window.setTimeout(() => {
      if (document.querySelector("[aria-modal='true'], .driver-popover"))
        return;
      import("./startTour").then((tour) => tour.startTitleTour(movie));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [movie]);
  return null;
}
