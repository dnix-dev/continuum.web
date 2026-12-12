"use client";

import { useEffect } from "react";
import { PICKER_TOUR_KEY, TOUR_KEY } from "./startTour";

/**
 * Shows the Add to group tour the first time that dialog opens. Put inside the
 * dialog, so it goes when the dialog does. It waits for the main tour, so the
 * two never stack.
 */
export function PickerTour() {
  useEffect(() => {
    let skip = true;
    try {
      skip =
        localStorage.getItem(PICKER_TOUR_KEY) !== null ||
        localStorage.getItem(TOUR_KEY) === null;
    } catch {}
    if (skip) return;
    const timer = window.setTimeout(() => {
      if (document.querySelector(".driver-popover")) return;
      import("./startTour").then((tour) => tour.startPickerTour());
    }, 700);
    return () => window.clearTimeout(timer);
  }, []);
  return null;
}
