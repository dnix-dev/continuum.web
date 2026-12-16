# Mobile API

The routes a React Native app (in its own repo) needs from this one. A plan: none of the new routes exist yet.

## Rules

- New routes start with `/api/mobile/v1`. Each one requires sign-in and filters by the signed-in user.
- Routes reuse the code behind today's server actions, so web and app behave the same.
- Secrets (database, TMDB and other keys) stay on the server. The app holds none.
- Old app versions stay in use, so don't change a route in a way that breaks them.

## Already there

| Route | For |
| --- | --- |
| `/api/auth/*` | Sign up, sign in, Google, password reset, account deletion. Add Better Auth's Expo plugin, and Sign in with Apple |
| `/api/avatar` | Your picture |
| `/api/posters/:itemId` | Uploaded posters |
| `/api/share/:token/picture` | A sharer's picture |
| `/api/share/:token/poster/:itemId` | Posters of a shared group |
| `/api/backup` | Backup |

Test each one with the app's sign-in.

## Phase 1: library and search

| Route | Wraps |
| --- | --- |
| `GET /library` | `fetchLibrary` |
| `POST /library/changes` | `saveLibrary`: marking, adding, editing, deleting and groups |
| `GET /search` | `searchTitles` |
| `GET /search/movies` | `searchMovies` |
| `GET /results/info` | `fetchTitleInfo` for a search result |
| `GET /results/films` | `fetchResultFilms` |
| `GET /results/trailer` | `fetchResultTrailer` |
| `GET /results/runtime` | `fetchRuntime` |
| `GET /results/chapters` | `fetchChapterCount` |

Phase 1 is enough for a first usable version.

## Phase 2: title page

| Route | Wraps |
| --- | --- |
| `GET /items/:id/trailer` | `fetchTrailer` |
| `GET /entries/info` | `fetchEntryInfo` |
| `GET /entries/trailer` | `fetchEntryTrailer` |
| `GET /runtimes` | `fetchRuntimes` |
| `GET /films/posters` | `fetchFilmPosters` |
| `POST /items/:id/check` | `checkCollection`, `checkEpisodes`, `checkNewTitles` |
| `GET /posters/search` | `searchPosters` |
| `PUT /items/:id/poster` | `savePosterChoice`, `savePosterUpload` |

## Phase 3: sharing

| Route | Wraps |
| --- | --- |
| `GET /shared` | `searchSharedGroups` |
| `GET /shared/presets` | `loadSharedPresets` |
| `GET /share/:token` | The shared page's data. New: the web builds it in the page |
| `GET /share/:token/preview` | `previewImport` |
| `POST /share/:token/import` | `importShared` |
| `POST /share/:token/heart` | `heartShared` |
| `POST /share/:token/report` | `reportShared` |
| `POST /groups/:id/updates` | `announceChanges`, `probeSource`, `addNewTitles`, `addBackTitles`, `applyCreatorOrder`, `unlinkCreator`, `relinkCreator`, `settleRemovedTitles`, `settleRemovedEntryRows` |

## Phase 4: profile

| Route | Wraps |
| --- | --- |
| `GET /profile` | `loadLook`, `loadShowSharedGroups` and the display name |
| `PATCH /profile` | `saveDisplayName`, `saveLookChoice`, `saveShowSharedGroups` |
| `PUT /profile/avatar` | `saveAvatarChoice`, `saveAvatarUpload` |
| `GET /backup/drive` | `loadDriveStatus` |
| `POST /backup/drive` | `backUpNow` |
| `DELETE /backup/drive` | `disconnectGoogleDrive` |

## Left out

Admin pages, the daily cron job, demo sign-in and the web tour.
