const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

/** Sources' text can carry HTML entities, tags and Markdown links. */
export const plainText = (value: unknown) =>
  typeof value !== "string"
    ? ""
    : value
        .replace(/<[^>]*>/g, " ")
        .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/\*\*|__/g, "")
        .replace(/&(#x?[\da-f]+|\w+);/gi, (whole, name: string) => {
          if (name[0] !== "#") return ENTITIES[name] ?? whole;
          const code =
            name[1] === "x" ? parseInt(name.slice(2), 16) : +name.slice(1);
          return code <= 0x10ffff ? String.fromCodePoint(code) : whole;
        })
        .replace(/[ \t]{2,}/g, " ")
        .trim();

/** A description for a search result, whole; the limit only stops runaways. */
export const summary = (value: unknown) =>
  plainText(value).slice(0, 10_000) || undefined;

// A score from a handful of people says little.
const MIN_VOTES = 10;

/** A score out of 10 to one decimal; leave `votes` out if it isn't known. */
export const rated = (score: unknown, votes?: number) =>
  typeof score === "number" &&
  score > 0 &&
  score <= 10 &&
  (votes === undefined || votes >= MIN_VOTES)
    ? Math.round(score * 10) / 10
    : undefined;
