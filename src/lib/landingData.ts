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

/** A series' page in small, for the "What episode was I on?" card. */
export interface SampleSeries {
  title: string;
  poster: string;
  season: number;
  /** Episodes of that season that are out. */
  total: number;
  /** The episode to continue from (the third), and its own name if it has one. */
  next: number;
  nextName?: string;
  /** The first episodes of the season, up to and including the next one. */
  rows: { label: string; done: boolean }[];
}

/** A film from this week's list, for the "What was that movie called?" card. */
export interface SampleFilm {
  title: string;
  year?: number;
  poster: string;
}

/** A comic from this week's list, for the "Which chapter did I stop at?" card. */
export interface SampleReader {
  title: string;
  type: MediaType;
  poster: string;
  /** Chapters out so far, and how many are read in the example. */
  total: number;
  done: number;
}

/** A film series from this week's list, for the "Organise and share" section. */
export interface SampleCollection {
  name: string;
  /** In release order. */
  parts: { title: string; year?: number; poster: string }[];
}

export interface LandingData {
  /** A film series, for the "Organise and share" section. */
  collection?: SampleCollection;
  /** A comic for the "Which chapter did I stop at?" card. */
  reader?: SampleReader;
  /** A series for the "Removed from your streaming service?" card. */
  removed?: SampleSeries;
  /** Three films from this week's list; the card's written ones if none came. */
  films?: SampleFilm[];
  /** A series from this week's list, for the "What episode was I on?" card. */
  series?: SampleSeries;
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
