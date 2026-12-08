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
    }
  | { ok: false; reason: "gone" };
