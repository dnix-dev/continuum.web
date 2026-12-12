"use client";

import { useEffect } from "react";
import { SETTINGS_TOUR_KEY, TOUR_KEY } from "./startTour";

/**
 * Shows the Settings tour the first time that page opens. It waits for the
 * main tour, so the two never stack, and for any dialog to close.
 */
export function SettingsTour() {
  useEffect(() => {
    let skip = true;
    try {
      skip =
        localStorage.getItem(SETTINGS_TOUR_KEY) !== null ||
        localStorage.getItem(TOUR_KEY) === null;
    } catch {}
    if (skip) return;
    const timer = window.setTimeout(() => {
      if (document.querySelector("[aria-modal='true'], .driver-popover"))
        return;
      import("./startTour").then((tour) => tour.startSettingsTour());
    }, 900);
    return () => window.clearTimeout(timer);
  }, []);
  return null;
}
