# Continuum: project rules

Continuum is a web app that tracks progress through TV series, movies, anime, comics and novels, including where you left off. It is not a streaming or reading site. Full brief: `continuum_restructure.md`.

## Current phase
**Backend.** The UI is approved. Build the backend one step at a time, following `docs/backend-schema.md`: database, accounts, saving, real search, hardening, going live. The app keeps running on dummy data until a step replaces it. No real search API calls before that step.

## Stack
- Next.js (App Router), TypeScript, Tailwind CSS v4
- Starting codebase: TailAdmin free Next.js template, stripped down to the app shell only
- Database: PostgreSQL through Prisma (local in Docker for development, hosted when live)
- Accounts: Better Auth (email/password and Google login)
- Later steps: TMDB / TVMaze / OMDb / Jikan
- Never develop against a production database. Secrets stay in `.env` files that git ignores

## Design direction
- Apple-like: clean, minimal, generous spacing, rounded corners, frosted-glass surfaces, soft shadows, system font stack, gentle transitions, large touch targets
- Mobile first: design at 375px, then scale to 1280px
- Multi-theme: light and dark modes plus accent color presets, all driven by CSS variable tokens (see `docs/design-tokens.md`)
- Never hard-code a color, radius or shadow in a component. Always use a token.

## Layout
A public landing page at `/` with the sign-in / sign-up form comes first. The app lives at `/app` and requires login (checked on the server).

The app itself is a single page with dynamic content. Collapsible sidebar (drawer on mobile): app name at the top, search/add and saved media list in the middle, user info and settings at the bottom. See `docs/ui-structure.md`.

## Docs to read before working
1. `docs/ui-structure.md`: screens, layout, component tree, folder structure
2. `docs/design-tokens.md`: themes, accents, tokens
3. `docs/dummy-data.md`: types and fake data
4. `docs/backend-schema.md`: approved data design for the backend

## Working rules
- Before writing code, summarize your understanding, list open questions, and propose a plan for the current stage.
- Work on one stage at a time, then stop and wait for my review.
- Keep components small (one job each) and files organized. Explain each change briefly.
- Ask before adding dependencies or changing the stack.
- Remove unused TailAdmin pages, demo data, charts and dependencies. List what you plan to remove and keep before deleting anything.
- Every database change is a Prisma migration committed with the code. Never reset a database that holds real data.
- Every query for user data is filtered by the signed-in user.
- Definition of done for UI work: works at 375px and 1280px, no console errors, all themes and accents work, no hard-coded colors.
