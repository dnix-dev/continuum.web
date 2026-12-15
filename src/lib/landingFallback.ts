import type { TrendingTitle } from "./landingData";

/**
 * Shown on the landing page when this week's lists can't be fetched (no TMDB
 * key, a slow or failing source), so the slider is never empty. Well-known
 * titles, in the slider's order: something to watch, then something to read,
 * in turn. Their covers are fixed addresses; none of it is read from anywhere.
 */
export const FALLBACK_TRENDING: TrendingTitle[] = [
  {
    id: "tmdb:movie:27205",
    title: "Inception",
    type: "movie",
    year: 2010,
    posterUrl:
      "https://image.tmdb.org/t/p/w342/ljsZTbVsrQSqZgWeep2B1QiDKuh.jpg",
    released: true,
  },
  {
    id: "mangaupdates:series:55099564912",
    title: "One Piece",
    type: "manga",
    year: 1997,
    posterUrl: "https://cdn.mangaupdates.com/image/i543411.jpg",
    released: true,
  },
  {
    id: "tmdb:tv:1396",
    title: "Breaking Bad",
    type: "series",
    year: 2008,
    posterUrl:
      "https://image.tmdb.org/t/p/w342/anFx9aTOOYqgS3v7x3R84Kz67ly.jpg",
    released: true,
  },
  {
    id: "mangaupdates:series:50369844984",
    title: "Omniscient Reader",
    type: "manhwa",
    year: 2020,
    posterUrl: "https://cdn.mangaupdates.com/image/i543859.jpg",
    released: true,
  },
  {
    id: "tmdb:tv:1429",
    title: "Attack on Titan",
    type: "anime",
    year: 2013,
    posterUrl:
      "https://image.tmdb.org/t/p/w342/hTP1DtLGFamjfu8WqjnuQdP1n4i.jpg",
    released: true,
  },
  {
    id: "mangaupdates:series:65954658329",
    title: "Lord of the Mysteries",
    type: "manhua",
    year: 2020,
    posterUrl: "https://cdn.mangaupdates.com/image/i535808.png",
    released: true,
  },
];
