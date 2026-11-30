# Continuum

> **Temporary README.** It describes the front-end prototype and will be rewritten once the backend exists.

Continuum keeps track of where you left off: the last episode of a series, the last chapter of a comic or novel, or whether you already finished a movie.

It is **not a streaming or reading site**. It only tracks progress.

## Status

The front end runs on sample data. The backend has started: a database and its tables exist, but the app doesn't read or write them yet. No real authentication or external API.

- Added titles, ticks, notes and groups reset on refresh or log out
- Login lasts until the browser tab closes
- Theme and accent colour are saved in the browser

## Run it

Needs Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |

## Local database

The app doesn't use it yet, but the backend work does. Needs Docker running.

```bash
cp .env.example .env   # then choose a password in both lines
npm run db:up          # start PostgreSQL on this computer only
npm run db:migrate     # create or update the tables
npm run db:seed        # load the sample data (replaces the sample account)
npm run db:down        # stop it; the data is kept
```

## Trying it out

Login is fake. Any valid email and a password work.

| To see | Do this |
|---|---|
| The sample library | Sign in |
| An empty library | Sign up as a new user |
| Sign-in error | Use the password `wrongpass` |
| Google sign-in error | Open `/?google=fail`, then use the Google button |
| Search results | Search `game`, `dune`, `one piece`, `titan`, `solo`, `tales` or `hobbit` |
| Search error | Search `error` |
| A group | Open **One Piece** in the sidebar |
| A very long list | Open the One Piece anime or manga inside that group |

## What works

**Tracking**
- TV series, movies, collections, anime, manga, manhwa, manhua, novels and your own custom types
- Mark one entry, "mark everything before it", or a whole season or range, with Undo
- "Last watched / Continue from" with a one-tap mark button
- Seasons, plus ranges of 100 for long lists, oldest or newest first

**Library**
- Dashboard with titles to continue and titles that are done or caught up
- Sidebar ordered by what you edited last
- Add from sample search, or add your own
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
├── data/dummy.ts   all sample library and search data
├── lib/            helpers (progress, types, grouping, links)
└── types/media.ts  data shapes
```

Colours, radii and shadows are CSS variables in `src/app/globals.css`. Components use tokens and don't hard-code colours.

## Documents

- [Project brief](continuum_restructure.md)
- [UI structure and behaviour](docs/ui-structure.md)
- [Design tokens](docs/design-tokens.md)
- [Sample data](docs/dummy-data.md)
- [Stage 1](docs/stage-1-plan.md) and [stage 2](docs/stage-2-plan.md) checklists
- [Project rules](CLAUDE.md)

## Not done yet

- Real accounts (Auth.js) and saving to the database; see [the data design](docs/backend-schema.md)
- Real search data (planned: TMDB, TVMaze, OMDb and Jikan). A source for manga chapter lists and for novels and other comics is still undecided
- Automated tests in this repository
- Testing on Safari and real phones, especially hold-and-drag
- Footer pages (About, Privacy, Terms) and TMDB attribution

## Credits

Project setup began from the [TailAdmin free Next.js template](https://github.com/TailAdmin/free-nextjs-admin-dashboard) (MIT). Its licence is kept in `LICENSE.tailadmin`.
