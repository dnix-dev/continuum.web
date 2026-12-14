"use client";

import { useEffect } from "react";
import { carryOverTours } from "./tourState";
import { useTourOnce } from "./useTourOnce";

/**
 * Shows the tour once to a new account, a moment after the app opens: not when
 * it was seen already (on any device), when an admin has switched it off, or
 * when a dialog is already open.
 */
export function FirstVisitTour() {
  // What this device remembered from before accounts goes to the account.
  useEffect(() => {
    void carryOverTours();
  }, []);
  useTourOnce("welcome", 1500, (tours) => tours.startTour(), {
    alone: true,
    blockedBy: "[aria-modal='true']",
  });
  return null;
}
