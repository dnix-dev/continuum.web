import { LOCALE } from "@/lib/locale";

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["day", 86_400_000],
  ["hour", 3_600_000],
  ["minute", 60_000],
];

/**
 * "3 hours ago", "yesterday" or "2 days ago", from a time in ms; the date
 * itself ("Dec 1") once it is more than a week back.
 */
export function timeAgo(then: number, now = Date.now()) {
  const gap = now - then;
  if (gap < 60_000) return "just now";
  if (gap > 7 * 86_400_000)
    return new Date(then).toLocaleDateString(LOCALE, {
      month: "short",
      day: "numeric",
    });
  const words = new Intl.RelativeTimeFormat(LOCALE, { numeric: "auto" });
  for (const [unit, size] of UNITS)
    if (gap >= size) return words.format(-Math.floor(gap / size), unit);
  return "just now";
}
