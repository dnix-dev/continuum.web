# Project: Continuum

## 1. Brief
Continuum is a web app for tracking your progress on media you consume, such as movies, TV series, anime and manga. It is for users who want to remember the last episode they watched, or whether they have already seen a movie.

It fixes two problems:
- Forgetting the last episode watched in a series you started a long time ago.
- Forgetting that you already watched a movie, but not being able to recall it.

After signing up, the first thing the user does is **Add** media. They search (for example "Game of Thrones"), and the app fetches the full episode list in release order. For movies and franchises (for example "The Hunger Games"), the app fetches every release in the franchise across the years.

## 2. Scope
**Must-have**
- Landing page at `/` with the sign-in / sign-up form, shown before the app
- Sign up, log in, log out with email and password (real accounts, stored locally for now)
- "Continue with Google" login on the landing page (Google OAuth through Better Auth)
- Search for movies and TV series across multiple APIs, with fallback when one has no result
- Track anime by episode, and manga, manhwa, manhua and novels by chapter (marked as read)
- Put related titles in a group (anime, manga, films, live action, fan-made), progress kept separately
- Add a search result to the user's library
- Make your own type (name, watch / read / listen / complete, and what one part is called)
- Add your own title when it isn't listed, and add episodes or chapters when a list is incomplete
- Personal notes per item
- Delete a title; edit your own titles; add, rename and delete episodes or chapters
- On add, fetch the full episode list (TV) in release order, or all franchise releases (movies)
- Mark an episode or movie as watched / unwatched
- Show "where I left off" (last watched episode) for every series
- Dashboard after login: titles to continue, with where you left off, and titles you've finished or are caught up on
- Library list in the sidebar; clicking an item shows its details and progress in the main pane

**Nice-to-have** (optional, after the must-haves work)
- Rating per movie or series
- Watch date per episode or movie
- Mark all episodes in a season as watched
- Filter or sort the library (in progress, finished, not started)
- Other sources as extra fallback APIs

**Non-goals (do NOT build)**
- Streaming or video playback
- Social features, sharing, recommendations
- Cloud hosting or deployment (local only for now)
- Mobile native app
- Importing from other trackers (Trakt, Letterboxd, etc.)

## 3. Tech stack and constraints
- Framework / language: Next.js (App Router) with TypeScript
- Styling: Tailwind CSS
- Data storage: PostgreSQL through Prisma (local for development, hosted when live)
- Auth: Better Auth with email and password and Google sign-in. Google needs a free OAuth client ID and secret from Google Cloud Console, with `http://localhost:3000/api/auth/callback/google` as the local redirect. Keys go in `.env`. This is set up in the backend stage, not the UI stage.
- Hosting / target: runs locally (`npm run dev`); later a host such as Vercel with a hosted PostgreSQL database
- Data sources (tried in this order, fallback if no result):
  1. TMDB (movies, TV, collections, episodes). Needs a free API key and attribution.
  2. TVMaze (TV shows and episodes). No key needed.
  3. OMDb (movies). Needs a free API key. Optional; not connected.
  - Anime and manga: Jikan. Its docs show anime episodes with titles and air dates. For manga only a chapter count (which can be empty) was found, so confirm the manga source before the backend stage.
- UI starting point: TailAdmin free Next.js template (MIT license; Next.js, React, TypeScript, Tailwind CSS v4). It is used as a starting codebase that we own and edit, not as a locked dependency.
  - Keep only what Continuum needs: the app shell (collapsible sidebar, header, layout) and a few base components
  - Remove unused dashboard pages, demo data, charts and any dependencies Continuum does not need
  - Restyle for the Apple-like look and replace its hard-coded colors with our own theme and accent tokens, so everything stays fully customizable
  - Confirm the final dependency list with me before installing
- Libraries to use or avoid: only the ones listed above. **Ask before adding any other dependency or changing the stack.** API keys live in `.env.local` and are never exposed to the browser.

## 4. Core user flows
**Flow: Sign up and log in**
1. User opens the site and sees the landing page with a short intro and the sign-in / sign-up form.
2. User creates an account (name, email, password), logs in, or taps "Continue with Google".
3. After login, the user goes to the app (`/app`), which shows the single-page layout with an empty library.

**Flow: Add media**
1. User clicks "Add" or "Search" in the sidebar.
2. User types a title (for example "Game of Thrones").
3. The app queries the APIs in order and shows a results list (title, year, type, poster).
4. User picks the correct result.
5. The app fetches the episode list in release order (TV), or all releases in the franchise (movies), and saves it to the library.
6. The new item appears in the sidebar list.

**Flow: Track progress**
1. User clicks an item in the sidebar.
2. The main pane shows the details, with seasons and episodes (TV) or releases (movies).
3. User marks episodes or movies as watched or unwatched.
4. A "Last watched" summary and "Continue from" pointer update.

**Flow: Remember what I watched**
1. User opens the library and clicks an item.
2. The main pane immediately shows the last watched episode, or the watched status of the movie.

## 5. Data model
> The approved backend design is in [docs/backend-schema.md](docs/backend-schema.md) and replaces the lists below where they differ (shared episode catalog, per-user progress).

**User**
- id (string)
- email (string, unique)
- passwordHash (string, optional: empty for Google accounts)
- name (string)
- image (string, optional, avatar from Google)
- provider (enum: credentials | google)
- createdAt (datetime)

**MediaItem** (a series, movie, or franchise saved by a user)
- id (string)
- userId (string, belongs to User)
- type (enum: series | movie | collection | anime | manga | manhwa | manhua | novel, or a user's own type)
- groupId (string, optional, belongs to Group)
- tag (string, optional, for example OVA, Special, Live action or Fan-made)
- title (string)
- year (number, optional for manual)
- posterUrl (string, optional)
- source (enum: tmdb | tvmaze | omdb | jikan | manual)
- externalId (string, ID in the source API; empty for manual)
- rating (number, optional)
- notes (string, optional)
- createdAt (datetime)
- updatedAt (datetime: last change; the library is listed newest first)
- progressAt (datetime, optional: last time something was marked watched or read)

**Entry** (one episode, chapter or movie release inside a MediaItem)
- id (string)
- mediaItemId (string, belongs to MediaItem)
- title (string)
- season (number, optional, TV and anime)
- number (number, optional, episode or chapter number)
- releaseDate (date, optional: unknown for manga chapters)
- watched (boolean)
- watchedAt (datetime, optional)

**Group** (titles a user groups together)
- id (string)
- userId (string, belongs to User)
- name (string)

Entries are stored in release order (sorted by `releaseDate`, then season and number).

Stored in: PostgreSQL, accessed through Prisma.

## 6. UI direction
**Landing page:** a public page at `/` with a short hero, a preview of the app, a "how it works" row, and the sign-in / sign-up form. On mobile it is one column with the form below the hero; on desktop it is two columns. It uses the same themes and accent presets as the app.

**App:** a single-page app (at `/app`) with dynamic content. The layout is similar to the Claude app: a collapsible sidebar on the left and a main content pane on the right.

**Sidebar (collapsible)**
- Top: app name, "Continuum"
- Middle: "Search / Add" button, then the user's saved media list (for example "Game of Thrones", "The Hunger Games"). Clicking an item loads its details in the main pane.
- Bottom: logged-in user info and Settings (including log out)

**Main pane**
- Search view: search box and results list
- Media view: title, poster, "Last watched / Continue from" summary, then episodes (grouped by season) or releases, each with a watched toggle
- Empty state when the library has no items

**Vibe and responsiveness**
- **Mobile first:** design and build for 375px first, then scale up to tablet and desktop (1280px)
- **Apple-like UI experience:** clean and minimal, with generous spacing, rounded corners, soft translucent or blurred surfaces (frosted glass), subtle shadows, a system font stack (SF Pro style), smooth and gentle transitions, and large touch-friendly controls
- **Multi-theme support:** light and dark at minimum, with more themes planned later. Colors, radii and shadows are defined as design tokens (CSS variables) so a theme is just a swapped set of values and no component hard-codes a color. Start with light and dark, and make adding a theme a small change.
- **Color accent presets:** the user picks from preset accent or color schemes (for example blue, purple, green, orange, pink) in Settings. The accent is a separate token layer from light and dark mode, so any accent works with any mode. The chosen mode and accent are remembered (dummy/local state for now). The exact preset list is decided during the UI stage.
- Sidebar is a slide-over drawer on mobile (opened from a menu button) and collapses to an icon strip on desktop

**UI-first approach**
- The UI is designed and built first, using hard-coded dummy data (a few fake series and movies with seasons, episodes and watched states)
- No backend, database, auth or real API calls until the UI is reviewed and approved
- Dummy data lives in one separate file so it is easy to swap for real data later

## 7. Definition of done
- UI is designed mobile first and works at 375px and 1280px
- UI follows the Apple-like direction and switching themes or accent presets changes the whole UI without code changes in components
- UI is approved by me with dummy data before any backend work starts
- No console errors or warnings
- A new user can sign up, search "Game of Thrones", add it, mark episodes watched, log out, log back in, and still see the progress
- Search falls back to the next API when one returns no results
- API keys are not exposed in the browser
- Empty, loading and error states are handled

## 8. Build order
UI first, mobile first, with dummy data. Backend work starts only after I approve the UI.

1. **Skeleton and layout (dummy data):** start from the TailAdmin free Next.js template and strip it down to the shell, then Next.js, TypeScript and Tailwind setup, folder structure, theme tokens (light and dark to start) plus accent color presets, with a theme and accent switcher in Settings, mobile-first layout with the sidebar drawer and collapsible desktop sidebar, placeholder main pane
2. **Full UI with dummy data:** landing page with the sign-in / sign-up form, search view, results list, media view (seasons, episodes, watched toggles, "Last watched / Continue from"), empty states, settings. All screens work from fake data and in-memory state.
3. **UI review:** I review the design at 375px and 1280px and request changes before anything else is built
4. **Core flow (backend):** search API route (TMDB, then TVMaze fallback), results from real APIs, add to library, fetch episodes in release order
5. **Persistence and accounts:** PostgreSQL and Prisma, sign up and login, save library and watched progress per user
6. **Polish and edge cases:** ratings and notes, loading and error states, nice-to-haves

## 9. Working rules for Claude
- Before writing code, summarize your understanding, list open questions, and propose a plan for the current stage.
- Work on one stage at a time, then stop and wait for my review.
- Keep components small and files organized; explain each change briefly.
- Ask before adding dependencies or changing the stack.
- Focus on the UI first, mobile first, with dummy data. Do not build backend, database, auth or API calls until I approve the UI.
