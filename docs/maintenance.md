# Keeping the landing page up to date

Notes for whoever changes the app next.

## The "One library" picture

The "One library for what you watch and read" picture on the landing page is not a screenshot. It is drawn by the app's own sidebar, top bars and home screen, given a made-up library and a made-up user, and it is inert (nothing in it can be used or saved).

- Change those components and the picture follows, with no extra work.
- If a new dashboard field needs data, add it to [`exampleLibrary.ts`](../src/lib/exampleLibrary.ts). A type error in [`AppPreview.tsx`](../src/components/landing/AppPreview.tsx) shows where a change needs handling.
- Its code is loaded only when the section is about to scroll into view ([`LazyAppPreview.tsx`](../src/components/landing/LazyAppPreview.tsx)), so it does not slow the first screen.
- If fewer than two example titles load, the page shows the saved screenshots in `public/screens` instead.

## Example titles and the cache

The slider and that picture use current titles from TMDB and MangaUpdates, kept for an hour. If the shape of that data changes, rename the source in [`landing.ts`](../src/server/landing.ts) (for example `watching-2` to `watching-3`) so old cached answers are not reused.

## Colours

Accents, light and dark come from tokens ([design tokens](design-tokens.md)). Don't hard-code a colour in the landing sections; the accent the visitor picked must reach everything.

## Settings

- `NEXT_PUBLIC_DONATE_URL`: the footer's "Support Continuum" button shows only when this is set. It is read when the site is built, so set it on the host and redeploy.
- Google sign-in shows only when its keys are set, so it does not appear locally without them.
