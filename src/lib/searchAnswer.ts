import type { SearchResult } from "@/types/media";

/** What a search from the Add page comes back with, when it comes back. */
export type SearchAnswer =
  | {
      status: "ok";
      results: SearchResult[];
      /** Comics and novels were wanted but couldn't be searched just now. */
      readingMissing: boolean;
    }
  /** This person has searched too often this minute. */
  | { status: "limited" };
