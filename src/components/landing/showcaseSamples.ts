import type { MediaType } from "@/types/media";

export interface ShowcaseSample {
  id: string;
  title: string;
  type: MediaType;
  year: number;
  /** Example progress, to show what the app keeps track of. */
  progressLabel: string;
  progress: string;
}

export const showcaseSamples: ShowcaseSample[] = [
  {
    id: "got",
    title: "Game of Thrones",
    type: "series",
    year: 2011,
    progressLabel: "Continue from",
    progress: "S2 · E3 What Is Dead May Never Die",
  },
  {
    id: "one-piece",
    title: "One Piece",
    type: "anime",
    year: 1999,
    progressLabel: "Continue from",
    progress: "Episode 1042",
  },
  {
    id: "berserk",
    title: "Berserk",
    type: "manga",
    year: 1989,
    progressLabel: "Continue from",
    progress: "Chapter 214",
  },
  {
    id: "aot",
    title: "Attack on Titan",
    type: "anime",
    year: 2013,
    progressLabel: "Continue from",
    progress: "S2 · E3",
  },
  {
    id: "csm",
    title: "Chainsaw Man",
    type: "manga",
    year: 2018,
    progressLabel: "Continue from",
    progress: "Chapter 97",
  },
  {
    id: "inception",
    title: "Inception",
    type: "movie",
    year: 2010,
    progressLabel: "Already watched",
    progress: "Finished in March 2019",
  },
];
