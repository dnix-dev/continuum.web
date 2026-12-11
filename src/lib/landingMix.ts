import type { TrendingTitle } from "./landingData";

export const SLIDES = 6;

/**
 * The slider's order: something to watch, then something to read, in turn.
 * Gaps on one side are filled from the other. A name appears once, however
 * many versions of it are trending; the next title takes the spare place.
 */
export function mixSlides(
  watch: (TrendingTitle | undefined)[],
  read: (TrendingTitle | undefined)[],
): TrendingTitle[] {
  // Watching comes first, so its version of a shared name is the one kept.
  const names = new Set<string>();
  const found = (list: (TrendingTitle | undefined)[]) =>
    list
      .filter((title) => title !== undefined)
      .filter((title) => {
        const name = title.title.trim().toLowerCase();
        if (names.has(name)) return false;
        names.add(name);
        return true;
      });
  const [screen, pages] = [found(watch), found(read)];
  // Half each where there is enough of both.
  const readCount = Math.min(
    pages.length,
    Math.max(SLIDES / 2, SLIDES - screen.length),
  );
  const first = screen.slice(0, SLIDES - readCount);
  const second = pages.slice(0, readCount);
  return Array.from({ length: Math.max(first.length, second.length) }, (_, i) =>
    [first[i], second[i]].filter((title) => title !== undefined),
  )
    .flat()
    .slice(0, SLIDES);
}
