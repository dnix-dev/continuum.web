import { unfinishedTitles } from "./home";
import type { MediaItem } from "@/types/media";
import type { TrendingTitle } from "./landingData";

/**
 * A small made-up library for the landing page's dashboard picture, in the
 * same shape the real app uses, so the real dashboard components can draw it.
 * Each title with a known place has the release before it marked done and the
 * one it points at left to do. Nothing here belongs to anyone.
 */
export function exampleLibrary(titles: TrendingTitle[]): MediaItem[] {
  const now = Date.now();
  return titles.flatMap((title, index): MediaItem[] => {
    const { place } = title;
    if (!place?.nextEntry) return [];
    const last = place.lastEntry
      ? [
          {
            ...place.lastEntry,
            watched: true,
            watchedAt: new Date(now).toISOString(),
          },
        ]
      : [];
    return [
      {
        id: title.id,
        type: title.type,
        title: title.title,
        year: title.year,
        posterUrl: title.posterUrl,
        // Earlier titles count as used more recently, as in the slider.
        updatedAt: now - index * 60_000,
        progressAt: now - index * 60_000,
        entries: [...last, { ...place.nextEntry, watched: false }],
      },
    ];
  });
}

/** Whether there are enough titles with a place to draw the dashboard. */
export const canDrawDashboard = (titles: TrendingTitle[]) =>
  unfinishedTitles(exampleLibrary(titles)).length >= 2;
