# Stage 1 plan: skeleton and layout (dummy data)

Goal: a mobile-first app shell at `/app` with the sidebar, theme and accent switching, and placeholder views. No backend.

## Before coding

- [x] Claude summarizes understanding, lists open questions, proposes the plan
- [x] I approve the plan
- [x] I approve the project folder location
- [x] I confirm the final dependency list

## Tasks

1. **Project base**
   - [x] Bring the TailAdmin free Next.js template into the project folder
   - [x] List what TailAdmin includes (pages, components, dependencies) and propose keep / remove
   - [x] I approve the list; remove unused pages, demo data, charts and dependencies
   - [x] App runs with `npm run dev`, no errors
2. **Tokens and themes**
   - [x] Add tokens from `docs/design-tokens.md` to `globals.css`
   - [x] Expose tokens to Tailwind with `@theme`
   - [x] Remove hard-coded TailAdmin colors
   - [x] Light, dark and system modes work
   - [x] Accent presets (blue, purple, green, orange, pink) work
   - [x] No flash of wrong theme on load
3. **Layout shell**
   - [x] App lives at `/app`; `/` redirects to `/app` until the landing page exists
   - [x] `AppShell`, `Sidebar` (header, library, footer), `MobileTopBar`, `MainPane`
   - [x] Mobile drawer with backdrop, closes on selection, Escape and backdrop tap
   - [x] Desktop sidebar collapses to an icon strip
4. **Placeholder views**
   - [x] Empty, Search, Media and Settings views as simple placeholders
   - [x] `ViewProvider` switches views from the sidebar
   - [x] Settings view has the theme and accent pickers
5. **Dummy data hookup**
   - [x] Add types and `dummy.ts` from `docs/dummy-data.md`
   - [x] Sidebar lists dummy media; clicking one shows its title in the Media view

## Definition of done

- [x] Works at 375px and 1280px
- [x] Every theme and accent works across the shell
- [x] No console errors or warnings
- [x] No hard-coded colors in components
- [x] I have reviewed it in the browser and approved

## Not in this stage

- Landing page, sign-in / sign-up form, Google button, fake login and the logged-out redirect (stage 2)
- Full media view, search behavior, loading and error states (stage 2)
- API calls, database or real auth (after the UI is approved)

## After this stage

Claude stops and waits for my review. Next: stage 2, the full UI with dummy data.
