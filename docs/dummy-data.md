# Dummy data

Used for the UI stage only. Lives in `src/data/dummy.ts`, with types in `src/types/media.ts`. The shapes match the future database model so swapping to real data is easy.

## Types
```ts
export type BuiltInType = "series" | "movie" | "collection" | "anime" | "manga" | "manhwa" | "manhua" | "novel";
export type TypeAction = "watch" | "read" | "listen" | "complete";
// a user's own type is carried in the value: custom:<action>:<unit>:<name>
export type MediaType = BuiltInType | `custom:${TypeAction}:${string}`;

export interface Entry {
  id: string;
  title: string;
  season?: number;        // TV and anime
  number?: number;        // episode, chapter, or order in a collection
  releaseDate?: string;   // ISO date; unknown for manga chapters
  watched: boolean;       // means "read" for manga
  watchedAt?: string;
}

export interface MediaItem {
  id: string;
  type: MediaType;
  title: string;
  year?: number;          // may be unknown for your own titles
  custom?: boolean;       // added by hand, not from search
  groupId?: string;   // titles that belong together
  tag?: string;       // "Live action", "Fan-made" and so on
  updatedAt?: number;     // last change, in ms; the sidebar sorts by it
  progressAt?: number;    // last time something was marked watched or read
  posterUrl?: string;     // placeholder gradient or local image for now
  rating?: number;
  notes?: string;
  entries: Entry[];       // already in release order
}

export interface SearchResult {
  id: string;
  type: MediaType;
  title: string;
  year: number;
  posterUrl?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  image?: string;                    // avatar, for example from Google
  provider: "credentials" | "google";
}
```

## Sample set (enough to design every state)
| Item | Type | State to show |
|---|---|---|
| Game of Thrones | series | Several seasons, partly watched, "Continue from" mid-season |
| Breaking Bad | series | Fully watched |
| The Hunger Games | collection | Some releases watched, some not |
| Inception | movie | Not watched |
| A new series | series | Nothing watched yet |
| Attack on Titan | anime | Seasons, partly watched |
| Berserk | manga | Chapters without dates, partly read |
| Fullmetal Alchemist | manga | Every chapter read |
| One Piece | anime | 1,100 episodes in ranges of 100, watched to 1,041 |
| One Piece | manga | 1,120 chapters, read to 1,089 |
| One Piece group | (group) | The anime and manga above, three films, a live-action series and a fictional fan-made one |

Keep episode lists short (4 to 6 per season, 2 to 3 seasons) so layouts are easy to check. One item should have a long title to test truncation.

## Search results (dummy)
A small fixed list that matches when the query contains a known word, plus a "no results" case and a loading delay (a short `setTimeout`) to design the skeleton state.

## Dummy user
`{ id: "u1", name: "Nares", email: "nares@example.com", provider: "credentials" }`. The Google button logs in the same dummy user with `provider: "google"` and a placeholder avatar.

## Helper
`getContinueFrom(item)` returns the first unwatched entry after the last watched one, or `null` when everything is watched. It lives in `src/lib/` and is reused later with real data.

## Rules
- No images fetched from the internet; use placeholder blocks or local files
- All data changes happen in memory and reset on refresh
