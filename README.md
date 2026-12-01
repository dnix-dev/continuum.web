# Continuum

> **Temporary README.** It describes the front-end prototype and will be rewritten once the backend exists.

Continuum keeps track of where you left off: the last episode of a series, the last chapter of a comic or novel, or whether you already finished a movie.

It is **not a streaming or reading site**. It only tracks progress.

## Status

Accounts and the library are real: both are saved in the local database. New accounts start empty. **Search is real** for TV series, movies and movie franchises, using TMDB with TVmaze as the fallback. Anime comes through the same sources. Manga, manhwa, manhua and Asian web and light novels come from MangaUpdates. Western comics and novels are added by hand.

- Theme and accent colour are saved in the browser
- There is no "forgot password" or email verification yet

## Run it

Needs Node.js 20.9 or newer, and Docker for the database.

```bash
npm install
cp .env.example .env   # fill in the passwords and BETTER_AUTH_SECRET
npm run db:up          # start PostgreSQL on this computer only
npm run db:migrate     # create or update the tables
npm run dev            # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm test` | Tests (Node's built-in runner; the saving tests need the database) |
| `npm run db:down` | Stop the database; the data is kept |

### Using it from a phone

With `npm run dev` running, open `http://<your computer's IP>:3000` on a device on the same Wi-Fi. The app finds this computer's network addresses itself; restart the dev server after changing networks. Google sign-in only works at `localhost`.

Anyone on that network can open it too, including with the weak `admin` / `admin` login, so don't do this on shared or public Wi-Fi.

### Google sign-in (optional)

Create an OAuth client in Google Cloud Console with the redirect address `http://localhost:3000/api/auth/callback/google`, put the ID and secret in `.env`, and restart the app. The button is hidden until both are set.

## Trying it out

Sign up with any email and a password of at least 8 characters. A new account starts empty.

For a quick local login, run `npm run db:admin`, then sign in as `admin` (or `admin@admin.local`) with the password `admin`. It is an ordinary account with a deliberately weak password, and the script refuses to run against a database that isn't local.

Search needs `TMDB_ACCESS_TOKEN` in `.env` (without it, TV comes from TVmaze only). MangaUpdates needs no key. Anything not found can be added with **Add your own**.

## What works

**Tracking**
- TV series, movies, collections, anime, manga, manhwa, manhua, novels and your own custom types
- Mark one entry, "mark everything before it", or a whole season or range, with Undo
- "Last watched / Continue watching from" (or "reading", by type) with a one-tap mark button
- Seasons, plus ranges of 100 for long lists, oldest or newest first

**Library**
- Dashboard with titles to continue and titles that are done or caught up
- Sidebar ordered by what you edited last
- Search your library from the sidebar; add new titles with ＋, from search or as your own
- Add, rename, delete and drag to reorder entries (hold the three dots)
- Notes with clickable web links
- Groups (for example anime, manga and films of one story), with tags such as OVA or Live action

**Appearance**
- Light, dark and system modes with five accent colours
- Designed mobile first

## Stack

Next.js (App Router), React, TypeScript, Tailwind CSS v4 and Base UI.

## Layout of the code

```
src/
├── app/            routes: / (landing) and /app
├── components/     landing, auth, layout, views, media, group, home,
│                   search, settings, ui
├── context/        auth, library, view and theme state
├── server/         database, sign-in and saving (server only)
├── lib/            helpers (progress, types, grouping, links)
└── types/media.ts  data shapes
```

Colours, radii and shadows are CSS variables in `src/app/globals.css`. Components use tokens and don't hard-code colours.

## Documents

- [Project brief](continuum_restructure.md)
- [UI structure and behaviour](docs/ui-structure.md)
- [Design tokens](docs/design-tokens.md)
- [Stage 1](docs/stage-1-plan.md) and [stage 2](docs/stage-2-plan.md) checklists
- [Project rules](CLAUDE.md)

## Not done yet

- Password reset and email verification
- Search for Western comics and novels
- The TMDB logo next to its credit
- Asking before merging an entry you added with one the source later publishes
- Wider test coverage: only a few helper functions are tested
- Testing on Safari and real phones, especially hold-and-drag
- Legal review of the Privacy and Terms drafts, a contact address, and account deletion

## Credits

Project setup began from the [TailAdmin free Next.js template](https://github.com/TailAdmin/free-nextjs-admin-dashboard) (MIT). Its licence is kept in `LICENSE.tailadmin`.
