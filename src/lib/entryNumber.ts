// Episode and chapter numbers. Extras and split chapters are written as
// decimals (552.1, 552.2), to the two places the database keeps.
const WRITTEN = /^\d{1,5}(\.\d{1,2})?$/;
const MAX = 99999;

export const isEntryNumber = (value: number) =>
  value >= 0 && value <= MAX && Math.round(value * 100) / 100 === value;

/** A typed number; some phone keypads give a comma for the point. */
export function readEntryNumber(text: string) {
  const written = text.trim().replace(",", ".");
  const value = Number(written);
  return WRITTEN.test(written) && isEntryNumber(value) ? value : undefined;
}

/** What to offer after adding one: 552.2 after 552.1, else the next whole. */
export function numberAfter(value: number) {
  const places = String(value).split(".")[1]?.length ?? 0;
  const step = 1 / 10 ** places;
  return Math.round((value + step) * 100) / 100;
}
