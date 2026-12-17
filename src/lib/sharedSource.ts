import { hasBlockedWord } from "@/lib/blockedWords";
import { linkTexts } from "@/lib/linkify";
import { fillWith } from "@/lib/noteTemplate";
import {
  cleanUrl,
  hostOf,
  sourceKind,
  sourceLabel,
  type ItemSource,
} from "@/lib/sources";
import type { MediaType } from "@/types/media";

/** What a shared group says about where a title is watched or read. */
export interface SharedSource {
  /** The service or site, as the sharer named it. */
  label: string;
  /** Safe to open: http or https. */
  url: string;
}

/**
 * A title's link that can go out with a shared group: the one set as where it
 * is watched or read, or else an address written in its note. A note link may
 * hold placeholders (`{{chapter}}`), filled in for whoever opens it.
 */
export type Shareable =
  | ({ from: "source" } & SharedSource)
  | { from: "note"; label: string; template: string };

/** Words the group's name wouldn't be allowed to have are not passed on. */
const allowed = (label: string) => Boolean(label) && !hasBlockedWord(label);

/**
 * The part of a title's source that goes out with a shared group: only a
 * working link, with the name it shows under. A name alone, an address that
 * isn't http(s), or blocked words, give nothing.
 */
export function sharedSource(source?: ItemSource): SharedSource | undefined {
  const url = source?.url ? cleanUrl(source.url) : undefined;
  if (!source || !url) return undefined;
  const label = sourceLabel({ ...source, url });
  return label && allowed(label) ? { label, url } : undefined;
}

/**
 * The first web address in a note, as written: only that address is ever
 * taken, never the words around it. Placeholders may stay in it.
 */
export function noteLink(notes?: string) {
  for (const text of linkTexts(notes ?? "")) {
    // With a stand-in for each placeholder it must still be a proper address.
    const tried = cleanUrl(
      fillWith(text, { season: 1, number: 1, title: "title" }),
    );
    if (!tried) continue;
    const label = hostOf(tried);
    if (allowed(label)) {
      return {
        label,
        template: /^www\./i.test(text) ? `https://${text}` : text,
      };
    }
  }
  return undefined;
}

/** What a title shares: its source link, or failing that one in its note. */
export function shareableLink(
  source?: ItemSource,
  notes?: string,
): Shareable | undefined {
  const own = sharedSource(source);
  if (own) return { from: "source", ...own };
  const link = noteLink(notes);
  return link && { from: "note", ...link };
}

/**
 * A note link for one person: the placeholders become their next chapter (or
 * the first, when they don't have the title). Nothing if one can't be filled,
 * such as a chapter's name for a title they haven't added.
 */
export function openNoteLink(
  template: string,
  entry: Parameters<typeof fillWith>[1] = { season: 1, number: 1 },
): string | undefined {
  const filled = fillWith(template, entry);
  return /\{\{/.test(filled) ? undefined : cleanUrl(filled);
}

/** "Watch on", "Read on", or "Open" for a type that is neither. */
export function linkVerb(type: MediaType) {
  const kind = sourceKind(type);
  return kind === "watch" ? "Watch on" : kind === "read" ? "Read on" : "Open";
}
