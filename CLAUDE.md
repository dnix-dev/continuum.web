# Continuum: project rules

Continuum is a web app that tracks watched movies and TV series, including the last watched episode. Full brief: `continuum_restructure.md`.

## Current phase
**Frontend design first.** Mobile first. Dummy data only. No backend, database, auth or real API calls until I approve the UI.

## Stack
- Next.js (App Router), TypeScript, Tailwind CSS v4
- Starting codebase: TailAdmin free Next.js template, stripped down to the app shell only
- Later (not now): SQLite + Prisma, Auth.js (email/password and Google login), TMDB / TVMaze / OMDb

## Design direction
- Apple-like: clean, minimal, generous spacing, rounded corners, frosted-glass surfaces, soft shadows, system font stack, gentle transitions, large touch targets
- Mobile first: design at 375px, then scale to 1280px
- Multi-theme: light and dark modes plus accent color presets, all driven by CSS variable tokens (see `docs/design-tokens.md`)
- Never hard-code a color, radius or shadow in a component. Always use a token.

## Layout
A public landing page at `/` with the sign-in / sign-up form comes first. The app lives at `/app` and requires login (fake login during the UI stage).

The app itself is a single page with dynamic content. Collapsible sidebar (drawer on mobile): app name at the top, search/add and saved media list in the middle, user info and settings at the bottom. See `docs/ui-structure.md`.

## Docs to read before working
1. `docs/ui-structure.md`: screens, layout, component tree, folder structure
2. `docs/design-tokens.md`: themes, accents, tokens
3. `docs/dummy-data.md`: types and fake data
4. `docs/stage-1-plan.md`: current stage checklist

## Working rules
- Before writing code, summarize your understanding, list open questions, and propose a plan for the current stage.
- Work on one stage at a time, then stop and wait for my review.
- Keep components small (one job each) and files organized. Explain each change briefly.
- Ask before adding dependencies or changing the stack.
- Remove unused TailAdmin pages, demo data, charts and dependencies. List what you plan to remove and keep before deleting anything.
- Definition of done for UI work: works at 375px and 1280px, no console errors, all themes and accents work, no hard-coded colors.
