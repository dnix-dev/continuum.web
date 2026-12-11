import type { SearchResult } from "@/types/media";

/**
 * `close`: nothing matched as typed, so near spellings are shown. `other-years`:
 * nothing from the year typed.
 */
export type SearchNote = "close" | "other-years";

/** What a search from the Add page comes back with, when it comes back. */
export type SearchAnswer =
  | {
      status: "ok";
      results: SearchResult[];
      /** Comics and novels were wanted but couldn't be searched just now. */
      readingMissing: boolean;
      note?: SearchNote;
    }
  /** This person has searched too often this minute. */
  | { status: "limited" };
