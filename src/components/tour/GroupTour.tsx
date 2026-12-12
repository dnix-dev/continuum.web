"use client";

import { useEffect } from "react";
import { useLibrary } from "@/context/LibraryProvider";
import { GROUP_TOUR_KEY, IMPORTED_TOUR_KEY, TOUR_KEY } from "./startTour";

/**
 * Shows a group tour the first time a group of that kind is opened: one for a
 * group you made (sharing it), one for a group copied from someone (keeping it
 * in sync, or unlinking it). It waits for the main tour to be done, so the two
 * never stack, and for any dialog to close.
 */
export function GroupTour({ id }: { id: string }) {
  const { follows, updatable, relinkable } = useLibrary();
  const imported =
    Boolean(follows[id]) || updatable.has(id) || relinkable.has(id);
  useEffect(() => {
    const key = imported ? IMPORTED_TOUR_KEY : GROUP_TOUR_KEY;
    let skip = true;
    try {
      skip =
        localStorage.getItem(key) !== null ||
        localStorage.getItem(TOUR_KEY) === null;
    } catch {}
    if (skip) return;
    const timer = window.setTimeout(() => {
      if (document.querySelector("[aria-modal='true'], .driver-popover"))
        return;
      import("./startTour").then((tour) => tour.startGroupTour(imported));
    }, 900);
    return () => window.clearTimeout(timer);
  }, [imported]);
  return null;
}
