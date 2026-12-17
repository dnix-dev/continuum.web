import { hasBlockedWord } from "@/lib/blockedWords";
import { fillWith } from "@/lib/noteTemplate";
import { cleanUrl, linkLabel, sourceKind, type ItemLink } from "@/lib/sources";
import type { MediaType } from "@/types/media";

/** What a shared group says about a title's link. */
export interface SharedSource {
  /** The service or site, as the sharer named it. */
  label: string;
  /** Safe to open: http or https. */
  url: string;
}

/**
 * A title's link that can go out with a shared group: the one its owner added
 * for the purpose. It may hold placeholders (`{{chapter}}`), filled in for
 * whoever opens it.
 */
export interface Shareable {
  label: string;
  template: string;
}

/** Words the group's name wouldn't be allowed to have are not passed on. */
const allowed = (label: string) => Boolean(label) && !hasBlockedWord(label);

/**
 * The part of a title's link that goes out with a shared group: only a
 * working address, with the name it shows under. A name alone, an address that
 * isn't http(s), or blocked words, give nothing.
 */
export function sharedSource(link?: ItemLink): SharedSource | undefined {
  const url = link?.url ? cleanUrl(link.url) : undefined;
  if (!link || !url) return undefined;
  const label = linkLabel({ ...link, url });
  return label && allowed(label) ? { label, url } : undefined;
}

/** What a title shares: its link, as a template. */
export function shareableLink(link?: ItemLink): Shareable | undefined {
  const own = sharedSource(link);
  return own && { label: own.label, template: own.url };
}

/**
 * A link for one person: the placeholders become their next chapter (or the
 * first, when they don't have the title). Nothing if one can't be filled, such
 * as a chapter's name for a title they haven't added.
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
