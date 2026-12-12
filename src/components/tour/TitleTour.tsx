"use client";

import { useEffect } from "react";
import { TITLE_TOUR_KEY, TOUR_KEY, type TitleKind } from "./startTour";

/**
 * Shows the title tour the first time a TV series, anime, movie or reading title opens. It
 * waits for the main tour, so the two never stack, and for any dialog to close.
 */
export function TitleTour({ kind }: { kind: TitleKind }) {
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
      import("./startTour").then((tour) => tour.startTitleTour(kind));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [kind]);
  return null;
}
