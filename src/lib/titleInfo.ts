/** What a source says about a title. Only what it actually has is listed. */
export interface TitleInfo {
  /** From TMDB, when it has one. */
  posterUrl?: string;
  overview?: string;
  facts: { label: string; value: string }[];
}

/** 134 becomes "2h 14m". */
export function duration(minutes: number | null | undefined) {
  if (!minutes || minutes < 1) return undefined;
  const hours = Math.floor(minutes / 60);
  const rest = Math.round(minutes % 60);
  return [hours && `${hours}h`, rest && `${rest}m`].filter(Boolean).join(" ");
}

export const facts = (list: [string, string | number | undefined | null][]) =>
  list.flatMap(([label, value]) =>
    value ? [{ label, value: String(value) }] : [],
  );
