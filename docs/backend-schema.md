# Backend step 1: data design

**Status: approved; steps 2 (database), 3 (accounts), 4 (saving) and 5 (search, except comics and novels) done.** The real schema is [prisma/schema.prisma](../prisma/schema.prisma), which is authoritative where it differs from the sketch below: it adds a `SAMPLE` source for seed data, optional unique usernames, column length limits, two database checks, and has the Session, Account and Verification tables for Better Auth in place of the sketch's `passwordHash`.

## Confirmed choices

| #   | Choice                                                                                       | Replaces in the brief                                                |
| --- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| A1  | PostgreSQL: local for development, hosted (Supabase or Neon) when live                       | SQLite                                                               |
| A2  | Shared catalog: episode lists are stored once; each user stores only their ticks and changes | Episodes copied per user                                             |
| A3  | Better Auth with email and password, plus Google                                             | Auth.js (its maintainers now recommend Better Auth for new projects) |
| A4  | Prisma for schema, migrations and queries                                                    | No change                                                            |

## The idea

```
CatalogTitle ──< CatalogEntry            shared by everyone, filled from search sources
     │                │
LibraryItem ───< UserEntry               private to one user
     │
User ──< Group, CustomType
```

- **Catalog** is what a source says exists. Users never edit it.
- **LibraryItem** is "this user tracks this title", with their notes, tag, group and any renamed details.
- **UserEntry** exists only where the user did something: ticked, renamed, moved, deleted or added an entry. No row means unwatched and unchanged.
- An entry (film, episode or chapter) can be **skipped** (`UserEntry.skipped`): it counts as finished in progress and status, but never as watched, so it has no date and stays out of history. A row is never both watched and skipped.
- A title can be pinned to the dashboard (`LibraryItem.pinnedAt`), at most 6 an account.
- A whole title can be skipped too (`LibraryItem.skipped`), keeping its progress. Nothing in it can be marked until it is unskipped. It shows as done if any of it was watched, and as skipped if none was. A movie uses the flag on its entry instead, so copies follow.
- A shared group can pass on **the titles typed in with "Add your own"** (`Group.shareOwnTitles`, on for a new share link and off for links made before it existed, one switch in the share window). Only the name, type, year and how many entries it has go out (never progress, notes, tags, the entries' own names or a link unless "links" is also on); the title names go through the same blocked-words check as the group name. Collections stay private. A title of a type the person made goes with that type's name, unit and action: adding the group makes the type for the viewer if they have none of that name (their own is used if they do). Viewers see them on the share page, and adding the group makes each one a title of their own (no link back to the sharer's, so later edits and newly added own titles do not follow). A title of theirs with the same name, type and year is reused, so nothing is made twice. Stopping sharing turns the switch off.
- The Add search offers shared groups for a title the sources don't have: when none of the results looks like what was typed (or there are none), groups others listed that hold a matching title (typed in by their creator, or in the catalogue) are shown above the results as "Found in shared groups", each with an "Includes “title”" pill. Matching ignores spacing and punctuation, needs three letters, and never offers the viewer's own groups, link-only or held groups, or any when shared groups are turned off. Groups that differ only in the typed-in titles they pass on are told apart, so one is not hidden as a repeat of the other.
- A shared group can pass on **a link for each title** (`Group.shareSources`, off by default, one switch in the share window). The link is its own field on the title (`LibraryItem.linkName`, `linkUrl`), added in the "Link" tab beside the notes; it is separate from "where you watch or read" (`sourceKey`, `sourceName`, `sourceUrl`), a private reminder of the platform that is never shared. Only a working http(s) link goes out, with the name it shows under (`{{chapter}}` and the like are filled from the viewer's own progress, or the first entry). A name alone, notes, the platform reminder and progress never go out. Viewers see it on the share page. A copy takes it as its own link (name and address), only for titles with no link of their own, on import and when new titles are added from the creator.
- A film in a **collection** has a link and a note of its own, in the same two tabs (`UserEntry.linkName`, `linkUrl`, `note`). They are private: a shared group still passes on only each title's link, never a film's. A backup carries them and a restore fills them only where the film has none.
- A title added with **Add your own** has no catalog record. All its entries are UserEntry rows.

## Schema sketch

```prisma
enum MediaType  { SERIES MOVIE COLLECTION ANIME MANGA MANHWA MANHUA NOVEL CUSTOM }
enum TypeAction { WATCH READ LISTEN COMPLETE }
enum Source     { TMDB TVMAZE OMDB JIKAN MANGAUPDATES }

model User {
  id           String   @id @default(cuid())
  email        String   @unique
  name         String
  image        String?
  passwordHash String?  // empty for Google-only accounts
  themeMode    String?  // light, dark or system; follows the user across devices
  accent       String?
  createdAt    DateTime @default(now())

  items        LibraryItem[]
  groups       Group[]
  customTypes  CustomType[]
  accounts     Account[]      // Auth.js adapter table (Google)
}
// Account and VerificationToken come from the Auth.js Prisma adapter.

model CatalogTitle {
  id         String    @id @default(cuid())
  source     Source
  externalId String
  type       MediaType
  title      String
  year       Int?
  posterUrl  String?
  fetchedAt  DateTime

  entries    CatalogEntry[]
  items      LibraryItem[]

  @@unique([source, externalId, type])
}

model CatalogEntry {
  id          String    @id @default(cuid())
  titleId     String
  externalId  String?
  season      Int?
  number      Decimal? @db.Decimal(7, 2)
  title       String
  releaseDate DateTime? @db.Date
  releaseYear Int?      // when only the year is known
  isShort     Boolean?  // films only; empty when the running time isn't known
  runtime     Int?      // films only, minutes
  sortKey     Float
  removedAt   DateTime? // gone from the source, kept for users' history

  titleRef    CatalogTitle @relation(fields: [titleId], references: [id])
  userEntries UserEntry[]

  @@index([titleId, sortKey])
}

model LibraryItem {
  id             String     @id @default(cuid())
  userId         String
  catalogTitleId String?    // empty for "Add your own"

  // Empty means "use the catalog value". Required when there is no catalog.
  type           MediaType?
  title          String?
  year           Int?

  customTypeId        String?
  groupId             String?
  tag                 String?
  notes               String?
  rating              Int?
  newestFirst         Boolean   @default(false)
  suggestionDismissed Boolean   @default(false)
  skipped             Boolean   @default(false) // the whole title is passed over
  chapterLimit        Int?      // a chapter total set below the source's
  chapterLimitOf      Int?      // the source's total at that time
  progressAt          DateTime?
  createdAt           DateTime  @default(now())
  updatedAt           DateTime  @default(now()) // set by the app, see "Rules"

  user         User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  catalogTitle CatalogTitle? @relation(fields: [catalogTitleId], references: [id])
  customType   CustomType?   @relation(fields: [customTypeId], references: [id])
  group        Group?        @relation(fields: [groupId], references: [id], onDelete: SetNull)
  entries      UserEntry[]

  @@unique([userId, catalogTitleId])
  @@index([userId, updatedAt])
}

model UserEntry {
  id             String    @id @default(cuid())
  itemId         String
  catalogEntryId String?   // empty for entries the user added

  watched        Boolean   @default(false)
  watchedAt      DateTime? // empty for bulk marking
  hidden         Boolean   @default(false) // the user deleted a catalog entry
  skipped        Boolean   @default(false) // passed over: finished, not watched
  keepSeparate   Boolean   @default(false) // chose not to merge with a source entry

  // Empty means "use the catalog value".
  title          String?
  sortKey        Float?
  isShort        Boolean? // the user's choice, over the catalog's
  tmdbId         Int?     // a film added by search, for More info
  runtime        Int?     // a film's length in minutes
  positionMinutes Int?    // where they stopped; empty once watched
  positionAt     DateTime? // when that was set
  note           String?  // up to 1,000 characters

  // Always kept, so progress survives if catalog data is cleared.
  season         Int?
  number         Decimal? @db.Decimal(7, 2)
  releaseYear    Int?     // only for entries the user added

  item         LibraryItem   @relation(fields: [itemId], references: [id], onDelete: Cascade)
  catalogEntry CatalogEntry? @relation(fields: [catalogEntryId], references: [id])

  @@unique([itemId, catalogEntryId])
  @@index([itemId])
}

model Group {
  id     String @id @default(cuid())
  userId String
  name   String

  user  User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  items LibraryItem[]
}

model CustomType {
  id     String     @id @default(cuid())
  userId String
  name   String
  action TypeAction
  unit   String

  user  User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  items LibraryItem[]

  @@unique([userId, name])
}
```

## Rules

**Building a user's list**

1. Take the catalog entries for the title and lay the user's rows over them.
2. Drop hidden ones, then add the user's own entries.
3. Order by the user's `sortKey` if set, otherwise the catalog's.

**Ordering.** Catalog keys are spaced (1000, 2000, 3000). Moving an entry gives it a value between its new neighbours. If the gap gets too small, that title is renumbered.

**Continue from** is worked out, not stored: a partly watched film (the first in order), otherwise the first unwatched entry after the last watched one, otherwise the earliest unwatched.

**`updatedAt`** (sidebar and dashboard order) changes on ticking, adding, renaming, deleting, reordering, notes, details, tags and grouping. It does not change on opening a title or switching sort order.

**`progressAt`** changes only when something is marked watched or read. Unticking leaves it. Undo restores the previous value.

**Undo.** A bulk action returns the previous state of the rows it changed, so the app can send it back.

**Catalog refresh.** New episodes appear for everyone, unwatched. A user's renames, order and deletions stay as they were.

**Duplicates.** When a source publishes an entry matching one the user added (same season and number), the app asks. _Merge_ links the user's row to the catalog entry and keeps their ticks; _keep both_ sets `keepSeparate` so it isn't asked again.

**Movies.** Adding a second movie to a movie turns it into a collection, for that user only. Adding a film to a collection sets `LibraryItem.entriesAddedAt`, so the collection shows under "Newly added" for 30 days (unless the user has marked something since).

**Short films.** 40 minutes or less. A collection asks TMDB for each film's running time; an unknown one leaves what is stored.

**Manga chapters** from search are plain numbers generated from the source's chapter count (see "How search works").

**Groups.** A group with no titles left is deleted.

**Deleting.** Removing a title removes the user's rows only. Deleting an account removes everything that belongs to that user.

## Rating Continuum

`AppRating`: one row a signed-in user (`userId` unique, cascades with the account): `stars` 1 to 5, an optional `message` of up to 1000 letters. Set in Settings under "Rate Continuum"; refused for demo accounts, and a message with a blocked word is refused. Six tries a minute per account. Only `/admin` (the Ratings tab) reads them: the average, how many gave each star, and each message, newest change first. Nothing is shown to other users.

## Demo count

`DemoCount`: one row a day (UTC) with how many demos started. It holds nothing about the visitor and stays after the demo accounts are removed. Only `/admin` (the Demos tab) reads it: today, the last 7 days and all time.

## Posters chosen by the user

`LibraryItem.posterUrl` overrides the catalog's picture: an address on a source's own image host, or `/api/posters/<item>` for an upload. Uploads are JPEG, at most 300 KB, stored in `ItemPoster` and served only to their owner. Moving them to file storage is the step to take if there are many users.

## Profile pictures

`User.image` is a preset (`/avatars/<name>.svg`), `/api/avatar` for an upload, a Google account's own address, or empty. Uploads are 256 × 256 JPEG, at most 100 KB, stored in `UserAvatar` and served only to their owner. Better Auth's `/update-user` is disabled, and email sign-up can't set a picture. The display name (1 to 120 characters) is changed through the app's own action.

## Limits and safety

The server must enforce these; today they exist only in the browser.

| Field                         | Limit                             |
| ----------------------------- | --------------------------------- |
| Title, group name             | 120 characters                    |
| Entry title                   | 160                               |
| Notes                         | 1,000 (stored as plain text)      |
| Tag / custom type name / unit | 40 / 30 / 20                      |
| Entries per title             | 2,000                             |
| Password                      | at least 8, stored only as a hash |

- Every read and write is filtered by the signed-in user. An ID from the browser is never trusted on its own.
- Security headers are set in `next.config.ts` from `src/lib/securityHeaders.ts`: a content policy (inline scripts allowed, as Next.js and the theme script need them), no framing, no type guessing, a referrer and permissions policy, and HTTPS only outside development. A new picture host goes in `src/lib/imageHosts.ts`, or the browser blocks it.
- Demo accounts (`src/server/demo.ts`) are real users with an address at `demo.continuum.invalid`, which can't be signed up for. Each gets its own sample library, can't upload pictures, and is removed after 12 hours by the daily job or the next demo. At most 150 at once and 5 an hour per address.
- `/api/cron/daily` (needs `CRON_SECRET`) refreshes 25 of the oldest catalog titles in anyone's library once over 30 days old, drops unused ones and expired demos. A title a source can no longer give is left as it was and logged.
- Deleting an account is Better Auth's `/delete-user`, with a hook that always requires the password where there is one. A Google-only account needs a sign-in less than a day old. Every table of the user's cascades from `User`.
- Better Auth keeps sessions in the database. Password hashes live on the Account table, not on User.
- Linking Google to an existing account by email alone is turned off.
- A Google sign-in must not silently take over a password account with the same email.
- API keys stay in `.env.local`, which git ignores.

## What changes from the brief's model

- Episodes move from per-user copies to the shared catalog.
- `provider` on User is replaced by linked accounts, so one person can use both sign-in methods.
- Added: groups, custom types, tags, hidden and reordered entries, `progressAt`, year-only release dates.
- Custom types become their own table. The app currently packs them into the type text; the server will translate.

## Size

Catalog rows grow with the number of titles, not users. UserEntry grows with what people tick: someone caught up on a 1,100-episode series still has about 1,100 rows. The dashboard needs progress for every title, so if that gets slow, counts can be cached on LibraryItem. Not planned at first.

## TMDB terms (checked from the terms page, dated October 20, 2023)

| Rule                                            | Effect on the design                                                                                                                        |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Data may not be cached for longer than 6 months | `fetchedAt` drives a refresh well before then; TMDB data that can't be refreshed is cleared                                                 |
| Data must be purged if the licence ends         | A user's ticks and notes must survive without catalog content, so each ticked row also needs its season and number                          |
| Free use is non-commercial only                 | Charging users or earning from the app needs a written agreement with TMDB                                                                  |
| Attribution with the TMDB logo and a set notice | Replace the footer placeholder: "This [product] uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB." |

The terms also bar making "derivatives" of TMDB content. How that applies to a cached catalog with user edits is not clear from the text; ask TMDB if the app is ever opened to the public. MangaUpdates' acceptable use policy is in its API description. TVMaze, Open Library and OMDb terms have **not** been checked yet. Jikan was shut down in 2026.

**Design change from this:** UserEntry rows for catalog entries also record `season` and `number`, not only rows the user added.

## How saving works (step 4)

- The page loads the whole library on the server. Each change shows at once, then goes to one server action as a small operation (`src/lib/libraryOps.ts`).
- Changes are sent one at a time, in order. If one fails, the ones queued behind it are dropped, the library is reloaded and the user is told.
- The action checks the session, validates every field (`src/server/library/validate.ts`) and confirms ownership before writing.
- Ids for new things are made in the browser, so they can be used before the save returns. Adding from search waits for the server.
- Not synced live: a second device shows changes after a refresh.
- Theme and accent are still kept in the browser.

## How search works (step 5)

- The browser asks the server; keys never leave it.
- All / Watch / Read decides which sources are asked. Each source's answer is remembered on its own, so switching asks only what hasn't been asked.
- Searches, movie running times and MangaUpdates titles are remembered for an hour in the server's memory (`src/server/search/cache.ts`; 1,500 answers and 20,000 running times), and each browser keeps its own search answers for 10 minutes.
- MangaUpdates gets one request a second. A search that would wait more than 2 seconds is turned away, and with All, comics aren't waited for beyond 3.5 seconds; the user is told and can try again. Running times are asked only for movies that have been on screen.
- Each user may search 30 times a minute (add, film and poster searches together), ask running times 60 times and title details 60 times (`src/server/rateLimit.ts`).
- The same limits also count by IP address, at three times the per-user figure. Sign-up by email is limited to 5 an hour per address (production only, like Better Auth's other limits). Google sign-ups aren't covered by that rule.
- Before going live: the address comes from `x-forwarded-for`, so the host or a proxy must set it. Without that a client can fake it, and if it holds several addresses, set Better Auth's `trustedProxies`, or everyone shares one sign-up limit.
- The memory, queue and limits are per server process. With more than one server they must move to a shared store before going live.
- TMDB first (TV, movies, collections). TVmaze if TMDB fails or lists no show of that name. TMDB's Japanese animation is labelled Anime.
- Adding fetches the entry list before saving: seasons without specials, and only episodes and films already out.
- A stored title is reused for a day. After each visit, up to 3 of the user's titles older than 3 days are refreshed. Removed entries are kept (`removedAt`).
- Unused TMDB and TVmaze copies are deleted after 150 days. A daily job keeps titles of users who never return within TMDB's 6-month limit.
- Comics and novels come from MangaUpdates (manga, manhwa, manhua, Asian web and light novels), asked alongside TMDB. Its policy asks for credit, caching and spaced requests: one request a second, titles stored like the others. Adult and fan-made works are filtered out.
- Chapters are plain numbers up to the source's best count (for novels, only the count written in its status). The user confirms the total when adding: higher adds their own rows, which stand once the source lists the same numbers; lower hides the rest until the source goes past its earlier count. Refreshing never removes chapters.
- Not done: Western comics and novels (Comic Vine, Open Library), OMDb, the duplicate "merge or keep both" question, and the TMDB logo.

## After approval

Step 2: local PostgreSQL, Prisma, first migration and a seed script from the sample data. New packages will be listed for your approval before installing.
