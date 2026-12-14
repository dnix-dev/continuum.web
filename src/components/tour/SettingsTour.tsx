"use client";

import { useTourOnce } from "./useTourOnce";

/** The Settings tour, the first time that page opens. */
export function SettingsTour() {
  useTourOnce("settings", 900, (tours) => tours.startSettingsTour());
  return null;
}
