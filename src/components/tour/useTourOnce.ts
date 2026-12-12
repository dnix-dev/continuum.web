"use client";

import { useEffect, useRef } from "react";
import type { TourId } from "@/lib/tours";
import { tourPending, welcomeSettled } from "./tourState";

type Tours = typeof import("./startTour");

/**
 * Starts a tour once per account, a moment after the page it belongs to
 * opens. It does nothing when the tour is finished or an admin has switched it
 * off, while something else is open, or (unless `alone`) until the welcome tour
 * is over, so two never stack. The tour code loads only when it is needed.
 */
export function useTourOnce(
  id: TourId,
  delay: number,
  start: (tours: Tours) => void,
  {
    alone = false,
    blockedBy = "[aria-modal='true'], .driver-popover",
    again,
  }: {
    /** Needn't wait for the welcome tour (a page reached from a link). */
    alone?: boolean;
    /** Something already open that rules the tour out. */
    blockedBy?: string;
    /** Starts again when this changes, for a page that swaps what it shows. */
    again?: unknown;
  } = {},
) {
  const latest = useRef(start);
  useEffect(() => {
    latest.current = start;
  });
  useEffect(() => {
    const ready = () => tourPending(id) && (alone || welcomeSettled());
    if (!ready()) return;
    const timer = window.setTimeout(() => {
      if (!ready() || document.querySelector(blockedBy)) return;
      void import("./startTour").then((tours) => latest.current(tours));
    }, delay);
    return () => window.clearTimeout(timer);
  }, [id, delay, alone, blockedBy, again]);
}
