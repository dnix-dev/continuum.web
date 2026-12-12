"use client";

import { useTourOnce } from "./useTourOnce";

/**
 * The Add to group tour, the first time that dialog opens. Put inside the
 * dialog, so it goes when the dialog does (which is why only an open tour
 * rules it out).
 */
export function PickerTour() {
  useTourOnce("picker", 700, (tours) => tours.startPickerTour(), {
    blockedBy: ".driver-popover",
  });
  return null;
}
