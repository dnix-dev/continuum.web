// Which kinds of search result are ticked. It starts with everything ticked,
// and is kept while you search again.
import type { MediaType } from "@/types/media";

export type TypeFilter =
  /** Everything except these, so a kind not seen before is ticked. */
  | { mode: "except"; types: MediaType[] }
  /** After "All" is unticked: only the ones ticked since. */
  | { mode: "only"; types: MediaType[] };

export const EVERYTHING: TypeFilter = { mode: "except", types: [] };
const NOTHING: TypeFilter = { mode: "only", types: [] };

export const isTicked = (filter: TypeFilter, type: MediaType) =>
  filter.types.includes(type) === (filter.mode === "only");

/** "All" is ticked while every kind found is. */
export const allTicked = (filter: TypeFilter, found: MediaType[]) =>
  found.every((type) => isTicked(filter, type));

export const toggleAll = (filter: TypeFilter, found: MediaType[]) =>
  allTicked(filter, found) ? NOTHING : EVERYTHING;

export function toggleType(
  filter: TypeFilter,
  type: MediaType,
  found: MediaType[],
): TypeFilter {
  const next: TypeFilter = {
    mode: filter.mode,
    types: filter.types.includes(type)
      ? filter.types.filter((other) => other !== type)
      : [...filter.types, type],
  };
  // Ticking the last one is the same as ticking "All".
  return allTicked(next, found) ? EVERYTHING : next;
}
