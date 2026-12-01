/** The Oscars' cutoff for a short film. */
const SHORT_MINUTES = 40;

/** `undefined` when the running time isn't known. */
export const isShortRuntime = (minutes: number | null | undefined) =>
  minutes ? minutes <= SHORT_MINUTES : undefined;
