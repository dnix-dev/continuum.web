import type { MediaType } from "@/types/media";

import type { Entry } from "@/types/media";

export interface TrendingTitle {
  id: string;
  title: string;
  type: MediaType;
  year?: number;
  /** Always present: titles without artwork aren't shown. */
  posterUrl: string;
  /** Whether it is out yet. */
  released: boolean;
  /** An example stopping point, from the real episode or chapter count. */
  place?: {
    next: string;
    unwatched: number;
    total?: number;
    /** The release before it, and the one it points at, so the dashboard
     *  preview can show "Last watched" and "Continue from" as the app does. */
    lastEntry?: Entry;
    nextEntry?: Entry;
  };
}

export interface LandingData {
  /** The slider. Empty when the source can't be reached, which hides it. */
  trending: TrendingTitle[];
  /** The "What episode was I on?" preview. */
  episodes: { show: string; titles: string[]; posterUrl?: string };
  /** The "Which chapter did I stop at?" preview. */
  chapters: {
    title: string;
    type: MediaType;
    posterUrl?: string;
    total: number;
  };
  /** The "What was that movie called?" preview. */
  movies: {
    id: string;
    title: string;
    year?: number;
    posterUrl?: string;
  }[];
}

/** Text for the previews if the source can't be reached. */
export const LANDING_FALLBACK: LandingData = {
  trending: [],
  episodes: {
    show: "Game of Thrones · Season 2",
    titles: [
      "1. The North Remembers",
      "2. The Night Lands",
      "3. What Is Dead May Never Die",
    ],
  },
  chapters: { title: "Solo Leveling", type: "manhwa", total: 200 },
  movies: [
    { id: "inception", title: "Inception", year: 2010 },
    { id: "arrival", title: "Arrival", year: 2016 },
    { id: "hg", title: "The Hunger Games", year: 2012 },
  ],
};
