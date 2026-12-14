/**
 * A group's description as it is drawn: the saved text is never changed.
 * Trimmed, one kind of line break, no trailing spaces, and at most one blank
 * line in a row.
 */
export function tidyDescription(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** One paragraph of running text, for the clamped view. */
export function flowDescription(tidy: string): string {
  return tidy.replace(/\n+/g, " ");
}

/** Paragraphs split at a blank line; a single break stays within one. */
export function descriptionParagraphs(tidy: string): string[][] {
  return tidy.split("\n\n").map((paragraph) => paragraph.split("\n"));
}
