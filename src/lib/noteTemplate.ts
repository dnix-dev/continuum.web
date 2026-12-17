import { getContinueFrom } from "@/lib/getContinueFrom";
import type { Entry, MediaItem } from "@/types/media";

const PLACEHOLDER =
  /\{\{\s*(?:(?:chapter|episode)(?:_(number|name))?|(season))\s*\}\}/gi;
/** Ends inside a link: the text so far runs on from "https://" or "www.". */
const IN_LINK = /(?:https?:\/\/|www\.)\S*$/i;

/** "The Great War!" as a link spells it: "the-great-war". */
const slug = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/\p{M}|['’]/gu, "")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .join("-");

/** What a placeholder needs from an entry. */
export type NoteEntry = Partial<Pick<Entry, "season" | "number" | "title">>;

/**
 * A note with its placeholders filled from one entry. Any it has no value for
 * stay as they are.
 */
export function fillWith(note: string, entry?: NoteEntry): string {
  return note.replace(
    PLACEHOLDER,
    (placeholder, part?: string, season?: string, offset?: number) => {
      if (season) return String(entry?.season ?? placeholder);
      if (part?.toLowerCase() !== "name") {
        return String(entry?.number ?? placeholder);
      }
      if (!entry?.title) return placeholder;
      return IN_LINK.test(note.slice(0, offset))
        ? slug(entry.title)
        : entry.title;
    },
  );
}

/**
 * A title's note as it is shown: `{{chapter_number}}` and `{{chapter_name}}`
 * (or `episode_…`, and `{{season}}`) become those of the next entry, or of the
 * last one when nothing is left. A bare `{{chapter}}` is the number. A name
 * inside a link is hyphenated. The saved note keeps the placeholders.
 */
export function fillNote(note: string, item: MediaItem): string {
  return fillWith(note, getContinueFrom(item) ?? item.entries.at(-1));
}

/** Whether placeholders are left in the text. */
export const hasPlaceholders = (text: string) => /\{\{/.test(text);
