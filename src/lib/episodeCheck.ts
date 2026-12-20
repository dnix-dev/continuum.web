/** An episode the source listed that this title didn't have before. */
export interface NewEpisode {
  season?: number;
  number?: number;
  title: string;
  /** ISO date, when the source has one. */
  date?: string;
}

/** An episode you deleted that the source still lists. */
export interface DeletedEpisode extends NewEpisode {
  /** The source entry's id, to bring it back by. */
  id: string;
}

/** What the source said when asked again; `found` is false when it can't be. */
export type EpisodeAnswer =
  | {
      found: true;
      added: NewEpisode[];
      deleted: DeletedEpisode[];
      /** Answered from what was stored a moment ago, not asked of the source. */
      cached?: boolean;
      /** Chapters hidden by a total the user set below the source's. */
      capped?: number;
    }
  /** Not asked: this title was checked a moment ago, or too many were. */
  | { found: false; limited?: { wait?: number } };
