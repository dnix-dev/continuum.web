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
      /** A ranked list whose order the viewer's copy does not follow. */
      orderChanged: boolean;
      /** The creator's titles the viewer took out of their copy: theirs to add back. */
      dropped: {
        id: string;
        name: string;
        type: string;
        year?: number;
        posterUrl?: string;
      }[];
      /** Names of the viewer's titles in the group that the creator's lacks. */
      extra: { itemId: string; name: string }[];
      /** The viewer's titles that the creator has since removed. */
      removed: { itemId: string; name: string }[];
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
      /** Copied from the creator, who has since taken them out: the viewer decides. */
      removedEntries: {
        itemId: string;
        name: string;
        /** "chapter", "episode" or "film". */
        noun: string;
        label: string;
        count: number;
      }[];
    }
  | { ok: false; reason: "gone" }
  /** Asked too often; `wait` is the seconds until it may be asked again. */
  | { ok: false; reason: "limited"; wait?: number };
