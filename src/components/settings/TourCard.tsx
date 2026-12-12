"use client";

import { Button } from "@/components/ui/Button";
import { InfoIcon } from "@/components/ui/icons";
import {
  GROUP_TOUR_KEY,
  IMPORTED_TOUR_KEY,
  PICKER_TOUR_KEY,
  ADD_TOUR_KEY,
  TITLE_TOUR_KEY,
  LIBRARY_TOUR_KEY,
  MONTHLY_TOUR_KEY,
  CATEGORIES_TOUR_KEY,
  SETTINGS_TOUR_KEY,
  HOME_TOUR_KEY,
  SEARCH_TOUR_KEY,
  SHARED_TOUR_KEY,
} from "@/components/tour/startTour";
import { PANEL_ACTION } from "./card";
import { PanelText, SettingsPanel } from "./SettingsPanel";

/** Plays the first-visit tour again, and lets the group tips show once more. */
export function TourCard() {
  const take = async () => {
    try {
      localStorage.removeItem(GROUP_TOUR_KEY);
      localStorage.removeItem(IMPORTED_TOUR_KEY);
      localStorage.removeItem(PICKER_TOUR_KEY);
      localStorage.removeItem(ADD_TOUR_KEY);
      localStorage.removeItem(TITLE_TOUR_KEY);
      localStorage.removeItem(LIBRARY_TOUR_KEY);
      localStorage.removeItem(MONTHLY_TOUR_KEY);
      localStorage.removeItem(CATEGORIES_TOUR_KEY);
      localStorage.removeItem(SETTINGS_TOUR_KEY);
      localStorage.removeItem(HOME_TOUR_KEY);
      localStorage.removeItem(SEARCH_TOUR_KEY);
      localStorage.removeItem(SHARED_TOUR_KEY);
    } catch {}
    const tour = await import("@/components/tour/startTour");
    tour.startTour();
  };

  return (
    <SettingsPanel
      id="tour"
      icon={<InfoIcon />}
      title="Tour"
      asideClassName="col-span-3 row-start-3 mt-3.5 @min-[500px]:col-span-2 @min-[500px]:col-start-2 @min-[860px]:col-span-1 @min-[860px]:col-start-3 @min-[860px]:row-span-2 @min-[860px]:row-start-1 @min-[860px]:mt-0 @min-[860px]:self-center"
      aside={
        <Button className={PANEL_ACTION} onClick={() => void take()}>
          Take the tour
        </Button>
      }
    >
      <PanelText>
        A quick look around Continuum. The tips on a group&apos;s page show
        again too.
      </PanelText>
    </SettingsPanel>
  );
}
