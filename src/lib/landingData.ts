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
  /** Cover art for the titles written into the sample cards. */
  covers: SampleCovers;
}

/** Each is missing while its source can't be reached. */
export interface SampleCovers {
  series?: string;
  reader?: string;
  /** Signal, in "Your place stays with you". */
  removed?: string;
  films: (string | undefined)[];
}
