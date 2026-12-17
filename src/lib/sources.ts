import { typeInfo } from "@/lib/mediaTypes";
import type { MediaType } from "@/types/media";

/** Where a title is watched or read: a known service, a name of your own, a link. */
export interface ItemSource {
  /** A key of `SERVICES`, or "other" for a name and link of your own. */
  key?: string;
  /** What you call it, for "other" and for a bare link. */
  name?: string;
  /** Where it opens; only http and https. */
  url?: string;
}

/** The services you can pick. */
export const SERVICES = [
  { key: "netflix", name: "Netflix" },
  { key: "max", name: "Max" },
  { key: "appletv", name: "Apple TV+" },
  { key: "disney", name: "Disney+" },
  { key: "prime", name: "Prime Video" },
  { key: "hulu", name: "Hulu" },
  { key: "crunchyroll", name: "Crunchyroll" },
  { key: "paramount", name: "Paramount+" },
  { key: "peacock", name: "Peacock" },
  { key: "youtube", name: "YouTube" },
  { key: "downloaded", name: "Downloaded" },
] as const;

/** A link of your own for a title, with a name if you gave one. */
export interface ItemLink {
  name?: string;
  /** Opens in a new tab; only http and https, and it may hold {{chapter}}. */
  url?: string;
}

export const isEmptyLink = (link?: ItemLink) =>
  !link || (!link.name && !link.url);

export const SERVICE_KEYS: readonly string[] = SERVICES.map((s) => s.key);

export const NAME_MAX = 60;
export const URL_MAX = 500;

/**
 * What the field is called for this type: "watch" for what is watched, "read"
 * for what is read; nothing for a type that is neither (listening, completing).
 */
export function sourceKind(type: MediaType): "watch" | "read" | undefined {
  const { action } = typeInfo(type);
  return action === "watch" || action === "read" ? action : undefined;
}

/** "Where you watch" or "Where you read". */
export const sourceHeading = (kind: "watch" | "read") =>
  kind === "watch" ? "Where you watch" : "Where you read";

/**
 * A link made safe to open: only http and https, with a scheme added when one
 * is missing ("example.com/x" becomes https). Anything else is refused. A
 * placeholder such as {{chapter}} may stand in it.
 */
export function cleanUrl(value: string): string | undefined {
  const text = value.trim();
  if (!text || text.length > URL_MAX || /\s/.test(text)) return undefined;
  // A scheme other than http(s), such as javascript: or data:, is never allowed.
  if (/^[a-z][a-z0-9+.-]*:/i.test(text) && !/^https?:\/\//i.test(text)) {
    return undefined;
  }
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    if (url.protocol !== "https:" && url.protocol !== "http:") return undefined;
    // A real address has a dot (or is localhost), so "hello" isn't one.
    if (!url.hostname.includes(".") && url.hostname !== "localhost") {
      return undefined;
    }
    // A placeholder like {{chapter}} stays readable; it is filled in when opened.
    return url
      .toString()
      .replace(
        /%7B%7B(?:(?:chapter|episode)(?:_(?:number|name))?|season)%7D%7D/gi,
        (found) => decodeURIComponent(found),
      );
  } catch {
    return undefined;
  }
}

/** "mangadex.org" from a link, without "www." */
export function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** What to call a source: the service, the name you typed, or the site's address. */
export function sourceLabel(source: ItemSource): string | undefined {
  const service = SERVICES.find((s) => s.key === source.key);
  if (service) return service.name;
  if (source.name) return source.name;
  if (source.url) return hostOf(source.url);
  return undefined;
}

/** What to call a link: the name you gave it, or the site's address. */
export function linkLabel(link: ItemLink): string | undefined {
  if (link.name) return link.name;
  if (link.url) return hostOf(link.url);
  return undefined;
}

/** Nothing set: no service, no name, no link. */
export const isEmptySource = (source?: ItemSource) =>
  !source || (!source.key && !source.name && !source.url);
