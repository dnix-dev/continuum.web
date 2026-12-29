<p align="center">
  <img src="docs/screenshots/logo.png" alt="Continuum logo" width="96">
</p>

# Continuum

Remembers where you left off: the last episode of a series, the last chapter of a comic or novel, or whether you already finished that movie.

**Live: [continuum.ndcls.dev](https://continuum.ndcls.dev)**. Press **Try the demo** for a filled library, with no sign-up.

> **Vibe coded:** this project was built mostly by prompting an AI coding assistant.

Continuum is **not a streaming or reading site**. It only tracks progress. It is a non-commercial portfolio project.

| Light | Dark |
|---|---|
| ![The landing page in light mode](docs/screenshots/landing.png) | ![The landing page in dark mode](docs/screenshots/landing-dark.png) |

![Dashboard showing titles to continue](docs/screenshots/dashboard.png)

| A title and its episodes | Searching to add |
|---|---|
| ![A series with its details and seasons](docs/screenshots/title.png) | ![Search results as cards](docs/screenshots/search.png) |

<img src="docs/screenshots/phone.png" alt="The dashboard on a phone in light mode" width="300">

## What it does

- **Tracks** TV series, movies, movie collections, anime, manga, manhwa, manhua, novels and types you name yourself
- **Marks progress** one entry at a time, everything before one, or a whole season or range, with Undo
- **Shows where to continue**, and for a part-watched film, the minute you stopped
- **Checks for updates:** new episodes, chapters and collection films, and restores ones you hid or removed
- **Edits lists:** add missing entries, rename, reorder and delete them
- **Makes it yours:** your own posters, and links to where you watch or read
- **Finds titles** through TMDB, TVmaze and MangaUpdates, with covers, ratings and running times; anything else can be added by hand
- **Organises** a library with search, filters, sorting, categories, pins, groups, tags and notes
- **Shares groups** by link: others can copy one, pick up titles added later, search shared lists and heart them; a ranked list carries its order to followers
- **Looks back** month by month at what you watched and read
- **Backs up** your library to a file you can restore, or daily to your Google Drive once you connect it
- **Installs** to the home screen like an app
- **Adapts** to light and dark, seven accent colours, phones and desktops

## How it's built

| Area | Choice |
|---|---|
| Framework | Next.js (App Router), React, TypeScript |
| Styling | Tailwind CSS v4 with CSS variable tokens, Base UI for dialogs and menus |
| Data | PostgreSQL through Prisma |
| Sign-in | Better Auth: email and password with email confirmation and password reset, optionally Google |
| Hosting | Vercel and Neon |

Some parts worth a look:

- **A shared catalog with per-user changes.** Episode lists are stored once; each user's rows hold only what they ticked, renamed, moved or added. See [the data design](docs/backend-schema.md) and [`rows.ts`](src/server/library/rows.ts).
- **One way to change a library.** The browser applies a change at once, then sends it as a small operation that the server validates and checks ownership of. See [`validate.ts`](src/server/library/validate.ts) and [`apply.ts`](src/server/library/apply.ts).
- **Being polite to outside services.** Searches wait for a pause in typing, answers are remembered, MangaUpdates requests are spaced and a long queue turns searches away, and each user and address is limited. See [`src/server/search/`](src/server/search/).
- **A demo that can't be spoiled.** Every visitor gets a temporary account, removed after a day. See [`demo.ts`](src/server/demo.ts).
- **Admin and moderation:** reports, shared groups, users and blocked emails are handled on a private admin page.
- **The basics of running it:** account deletion, security headers, error pages and a daily cleanup job.

## Known limits

- Password reset and sign-up email confirmation need a [Resend](https://resend.com) key; without one, a hosted copy sends no email
- Search memory, queues and rate limits live in each server's memory, so they are weaker when several run
- Western comics and novels aren't searchable
- Chapter counts from MangaUpdates are estimates, which you can correct when adding
- Changes aren't synced live between devices; refresh to see them
- Not load-tested, and not thoroughly tested on Safari, real phones or tablets
- The Privacy and Terms pages are drafts without legal review

## Run it locally

Needs Node.js 20.9 or newer, and Docker for the database.

```bash
npm install
cp .env.example .env   # fill in the passwords and BETTER_AUTH_SECRET
npm run db:up          # PostgreSQL, reachable only from this computer
npm run db:migrate     # create the tables
npm run dev            # http://localhost:3000
```

Search for TV and films needs a free `TMDB_ACCESS_TOKEN` in `.env`; without it, TV comes from TVmaze only. MangaUpdates needs no key.

| Command | What it does |
|---|---|
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm test` | Tests with Node's built-in runner; those that need a database run only against a local one |
| `npm run build` | Production build |
| `npm run db:admin` | A deliberately weak local login (`admin@admin.local` / `admin`); refuses any other database |
| `npm run db:down` | Stop the database, keeping its data |

**Google sign-in** is optional: register `http://localhost:3000/api/auth/callback/google` as a redirect address in Google Cloud, and put the ID and secret in `.env`.

**From a phone** on the same Wi-Fi, open `http://<your computer's IP>:3000` while `npm run dev` runs. Anyone on that network can reach it too, including the weak local login, so don't do this on public Wi-Fi.

To put it online, see [deployment](docs/deploy.md).

## Layout

```
src/
├── app/            routes: the landing page, /app, public pages and APIs
├── components/     screens and controls, one job each
├── context/        library, sign-in, view and theme state
├── server/         database, sign-in, saving and search (server only)
├── lib/            shared helpers
└── types/
prisma/             schema and migrations
tests/
```

More: [FAQ](https://continuum.ndcls.dev/faq), [user guide](docs/user-guide.md), [UI behaviour](docs/ui-structure.md), [design tokens](docs/design-tokens.md), [data design](docs/backend-schema.md) and [keeping the landing page up to date](docs/maintenance.md).

## Credits

- This product uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.
- Some TV information from [TVmaze](https://www.tvmaze.com/) (CC BY-SA), comics and novels from [MangaUpdates](https://www.mangaupdates.com/), and some covers from [Open Library](https://openlibrary.org/).
- Posters and titles in the screenshots belong to their owners.
- Set up from the [TailAdmin free Next.js template](https://github.com/TailAdmin/free-nextjs-admin-dashboard) (MIT); its licence is in `LICENSE.tailadmin`.
- Continuum's own code is under the [MIT licence](LICENSE). The posters, titles and logos shown in the app belong to their owners and are not covered by it.
