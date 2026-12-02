# Stage 2 plan: full UI with dummy data

Goal: every screen works from fake data and in-memory state. No backend, no new dependencies.

## Tasks

1. **Fake login**
   - [x] `AuthProvider`; login remembered until the browser tab closes
   - [x] `/app` redirects to `/` when logged out; `/` redirects to `/app` when logged in
   - [x] Log out works
2. **Landing page**
   - [x] Top bar with theme toggle, hero with app preview, how it works, footer
   - [x] One column on mobile, two on desktop
3. **Auth form**
   - [x] Sign in / Sign up tabs, email kept when switching
   - [x] Google button with placeholder icon
   - [x] Validation (password 8+), show / hide password, loading and error states
4. **Media view**
   - [x] "Last watched / Continue from" (latest watched in release order)
   - [x] Collapsible seasons (current one open) or releases, with watched toggles
5. **Search**
   - [x] Results with Add / Added, skeletons, no-results and error states

## Test triggers (UI stage only)

| To see        | Do this                                        |
| ------------- | ---------------------------------------------- |
| Sign-in error | Sign in with password `wrongpass`              |
| Google error  | Open `/?google=fail` and use the Google button |
| Search error  | Search `error`                                 |
| Empty library | Create a new account (Sign up)                 |

## Definition of done

- [x] Works at 375px and 1280px
- [x] Every theme and accent works
- [x] No console errors or warnings
- [x] No hard-coded colors in components
- [ ] I have reviewed it in the browser and approved

## Not in this stage

Ratings, notes, watch dates, mark a whole season, filtering, removing a title, and anything backend.
