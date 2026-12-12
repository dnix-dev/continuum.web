"use client";

import { useState } from "react";
import { initTours } from "./tourState";
import { useTourOnce } from "./useTourOnce";

/**
 * The shared group tour, the first time someone opens a shared link. This page
 * is outside the app, so it loads the account's tours itself, and it doesn't
 * wait for the welcome tour.
 */
export function SharedTour({
  state,
}: {
  state: { done: string[]; off: string[] };
}) {
  useState(() => {
    if (typeof window !== "undefined") initTours(state);
  });
  useTourOnce("shared", 900, (tours) => tours.startSharedTour(), {
    alone: true,
  });
  return null;
}
