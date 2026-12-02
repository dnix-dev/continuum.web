export interface Piece {
  text: string;
  /** Part of what was typed. */
  match: boolean;
}

/**
 * Cuts `text` into pieces at the first place the words appear (any case), so
 * the match can be set in bold. No match is one plain piece.
 */
export function splitMatch(text: string, words: string): Piece[] {
  const term = words.trim().toLowerCase();
  const at = term ? text.toLowerCase().indexOf(term) : -1;
  if (at === -1) return [{ text, match: false }];
  return [
    { text: text.slice(0, at), match: false },
    { text: text.slice(at, at + term.length), match: true },
    { text: text.slice(at + term.length), match: false },
  ].filter((piece) => piece.text);
}
