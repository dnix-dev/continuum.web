export interface TextPart {
  text: string;
  /** Set only for a safe web address. */
  href?: string;
}

// Only text that starts like a web address is ever considered.
const CANDIDATE = /\b(?:https?:\/\/|www\.)[^\s<>"'`]+/gi;

/** Drops sentence punctuation, and a closing bracket the link didn't open. */
function trimEnd(url: string) {
  const count = (char: string) => url.split(char).length - 1;
  for (;;) {
    const last = url.slice(-1);
    const unopened =
      (last === ")" && count(")") > count("(")) ||
      (last === "]" && count("]") > count("["));
    if (!unopened && !".,;:!?".includes(last)) return url;
    url = url.slice(0, -1);
  }
}

/** The address to link to, or `undefined` if it isn't plain http(s). */
function safeHref(text: string) {
  try {
    const url = new URL(/^www\./i.test(text) ? `https://${text}` : text);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.href
      : undefined;
  } catch {
    return undefined;
  }
}

/** The web addresses in a text, as written (placeholders and all). */
export function linkTexts(value: string): string[] {
  return [...value.matchAll(CANDIDATE)]
    .map((match) => trimEnd(match[0]))
    .filter((text) => safeHref(text));
}

/**
 * Splits text into plain and link parts. It returns data, never HTML, so React
 * escapes everything when it is shown.
 */
export function linkify(value: string): TextPart[] {
  const parts: TextPart[] = [];
  let end = 0;
  for (const match of value.matchAll(CANDIDATE)) {
    const text = trimEnd(match[0]);
    const href = safeHref(text);
    if (!href) continue;
    if (match.index > end) parts.push({ text: value.slice(end, match.index) });
    parts.push({ text, href });
    end = match.index + text.length;
  }
  if (end < value.length) parts.push({ text: value.slice(end) });
  return parts;
}
