/** The titles an imported group is missing, as the check lists them. */
export type SourceUpdates =
  | {
      ok: true;
      creator: { name: string; picture?: { src: string } };
      titles: {
        id: string;
        name: string;
        /** The type's label, e.g. "TV Series". */
        type: string;
        year?: number;
        posterUrl?: string;
      }[];
      /** Names of the viewer's titles in the group that the creator's lacks. */
      extra: string[];
      /** Chapters, episodes and films the creator added, title by title. */
      entries: {
        id: string;
        name: string;
        posterUrl?: string;
        /** "chapter", "episode" or "film". */
        noun: string;
        label: string;
        count: number;
      }[];
    }
  | { ok: false; reason: "gone" };
