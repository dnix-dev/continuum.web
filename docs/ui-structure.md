# UI structure

## Approach

A public landing page comes first. It has the sign-in and sign-up form, so a visitor must log in or sign up before reaching the app. After login, the app is a single page with dynamic content. The sidebar is always present, and the main pane swaps between views without full page navigation.

## Routes

| Route                          | Who sees it        | What it shows                                 |
| ------------------------------ | ------------------ | --------------------------------------------- |
| `/`                            | Logged-out visitor | Landing page with the sign-in / sign-up form  |
| `/app`                         | Logged-in user     | The app shell (sidebar and main pane)         |
| `/share/<token>`               | Logged-in user     | A group someone shared                        |
| `/admin`                       | Admins only        | Reports, shared groups, users, blocked emails |
| `/about`, `/faq`, `/privacy`, `/terms` | Anyone     | Information pages                             |

Login is real (Better Auth). `/app` and `/share/<token>` are checked on the server, and a logged-out visitor is sent to `/`. `/admin` shows "Page not found" to everyone but admins.

Inside `/app` the screen you are on is kept in the address after the `#` (nothing is asked of the server), so a reload comes back to the same screen, the browser's Back button steps between screens, and a title can be bookmarked. The Dashboard has no `#`. An address for a title or group that no longer exists, or one that isn't recognised, shows the Dashboard.

| Address            | Screen                                                  |
| ------------------ | ------------------------------------------------------- |
| `/app`             | Dashboard                                               |
| `/app#/library`    | All Library (`#/library/<type>` starts filtered to one) |
| `/app#/categories` | Categories                                              |
| `/app#/monthly`    | Monthly                                                 |
| `/app#/add`        | Add (`?group=<id>&q=<words>` for a group or a search)   |
| `/app#/title/<id>` | A title                                                 |
| `/app#/group/<id>` | A group                                                 |
| `/app#/settings`   | Settings                                                |

## Landing page (mobile first)

**Purpose:** explain Continuum in one glance and get the visitor to sign in or sign up.

**The banner** is the first screen, one full-width section on animated waves tinted by the accent colour (separate still layers that only slide; they stop for reduced motion). Its bottom fades into the page colour. It holds, top to bottom on mobile:

1. **Top bar:** the app icon and "Continuum", an accent picker, the theme toggle and, below 1024px, a "Sign in" link to the form. It has no background or line and is not fixed: it scrolls away with the banner
2. **Words:** headline ("Tired of forgetting where you left off?"), a supporting paragraph, and three short promises with icon tiles (Track your progress, Pick up right where you left off, Sign in on any device). Centred below 1024px, with smaller icon tiles
3. **Slider:** a floating stack of poster cards (see "Landing slider" under Behaviors), with arrows, dots and a pause button
4. **Auth card:** form with a Sign in / Sign up switch
   - At the top, only when the Google keys are set: "Continue with Google" button (on the Sign in tab only; it also makes the account the first time), then a divider line with "or"
   - Sign in: email, password, "Sign in" button
   - Sign up: name, email, password, confirm password, "Create account" button. The "no password reset" hint appears only once the password is refused. Nobody is signed in by it: the card turns into "Check your email" (the address, a "Send the link again" button after 60 seconds, "Use a different email"), and the link in the email, good for an hour, confirms the address and signs them in. Signing in before that is refused with a new link sent. Google sign-ins and the demo need no confirmation; accounts made before this existed were marked confirmed. With no `RESEND_API_KEY` the link is printed in the terminal while developing, and on a host nothing is required
   - Inline validation messages, show / hide password, loading state on submit, error state (for example "That password doesn't match")
   - Under the form, below a line: "Try the demo" and a one-line note that it needs no sign-up

**Below the banner**, each section centred in a column at most 1160px wide, with an eyebrow label and a heading:

5. **Sound familiar? / "Never lose your place again":** three questions (which episode, which chapter, what was that movie called), each with an icon, a line of text, the benefit in a badge and a picture of the piece of the app that answers it (a title with its "Continue from" tile and episodes; a chapter list; a searchable library). Side by side from 720px, alternating sides; stacked and centred below it. The pictures are static and can't be used
6. **All your media / "Every show, film and chapter, in one place":** a picture of the dashboard, drawn by the app's own sidebar, top bars and home screen with a made-up library and user (see `docs/maintenance.md`). It is inert and loaded only when it nears the screen
7. **Progress that never gets lost / "Your place stays with you":** two cards (a title removed from a streaming service; watching or reading downloads), each with a small demo, side by side from 720px
8. **Three quick steps / "How it works":** Search a title, Add it, Tick off what you've finished, with an arrow from each to the next
9. **Closing panel:** "Ready to keep your place?" with "Try the demo" and "Create account" (which switches the card to Sign up and scrolls to it)
10. **Footer:** brand and one-line description; "Help & info" links (`/about`, `/faq`, `/privacy`, `/terms`; Privacy and Terms are marked as drafts); credits (TMDB, with TVmaze and MangaUpdates linked); a bottom bar with the year and, only when `NEXT_PUBLIC_DONATE_URL` is set, a "Support Continuum" button (also at the foot of Settings in the app), followed by "Contact support", which opens the mail app and, from 640px, shows continuum@ndcls.dev. The information pages share the landing page's top bar and footer; "Continuum" in the bar returns to `/`. `/donate` shows a GCash (QR Ph) code to scan, enlarge or save, from `public/donate/` ("Coming soon" until added). A "Back to top" button appears on every page once it is scrolled

**Covers** in sections 5 and 7 are real ones fetched with the slider's titles; a gradient stands in when a source is down.

**Layout:** the banner is two columns from 1024px (words and slider on the left, auth card on the right) and three from 1280px (words, slider exactly in the middle, auth card). Side margins grow with the screen. The feature sections change at 720px and 1100px.

**Rules:** same tokens, themes and accent presets as the app. Large touch targets. The form is keyboard friendly (Enter submits, correct input types, autocomplete attributes).

## Views (main pane)

| View        | When shown                                          | Content                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ----------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Dashboard   | After login, from the logo and from the home button | "Pick up where you left off" (every unfinished title, most recently used first), "Newly added" and "Done and caught up". A switch (remembered on the device) shows them as posters (the default) or rows. A poster tile has how far you are on it, a progress bar, the title, type and how long ago, then "Up next" beside a Mark button; a row says what happened last and what is next, with the same button. A group shows once, under its name. A tile opens the title it shows, whose page links back to the group. Only the Dashboard uses the full width. With nothing in the library it offers shared groups to start from                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| All Library | The sidebar link "All Library"                      | Every title, as a grid of posters (the default) or a list, with a grid / list switch (remembered on the device). An All / Ongoing / Done / Not started switch (the Sign in / Sign up style), then Type, Year and Sort by dropdowns (Recently updated, Recently added, A to Z, Z to A, Year newest or oldest first; titles with no year go last) and "Clear filters". Recently updated puts titles you have marked first, by when you last marked something, then those only added. A count says how many of your titles show                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Categories  | The sidebar link "Categories"                       | One card for each type you have (built-in ones in their usual order, then your own): its name, how many titles, "2 ongoing · 5 done · 1 not started" and a progress bar. A card opens All Library filtered to that type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Monthly     | The sidebar link "Monthly"                          | What you marked watched or read in a month, by the date you marked it. It opens on your latest month with something in it. A bar with arrows and Month and Year dropdowns (months with something are marked with a dot; none past this month); an All / Watched (n) / Read (n) switch (Other appears in months that have some) with a Sort by dropdown beside it (Most marked, Last marked, A to Z, Z to A, Year); the titles marked, as the same grid or list as All Library, each saying how many episodes, chapters or films. Entries ticked in bulk have no date and aren't counted; a note says how many                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Empty       | Dashboard, when the library has no items            | Invitation to add first media, "Add media" button                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Add         | The top bar's Add button                            | An All / Watch / Read / Group switch (remembered on the device; Watch asks only TMDB and TVmaze, Read only MangaUpdates, Group finds groups other people share by name) beside a box (focused on arrival) that searches online after a one-second pause in typing, from three characters, or at once on Enter; answers are remembered; "Too many searches" appears after 30 in a minute, and a notice with "Try again" when comics are busy, result cards of one height, the poster filling the left side; nothing scrolls, and the description ends with "…" where the card runs out of room ("Add" floats over the bottom right, appearing on hover or keyboard focus; always shown on touch), in as many columns as fit (like the dashboard; Add uses the full width), with a large poster, title, type, year, rating out of 10 (when ten or more voted, or the source gives no count), running time for movies (filled in just after), genres and as much description as fits, "Add" action, "Add your own". Results show as posters or rows, with a Sort menu |
| Media       | A saved item clicked                                | Header (poster, title, year, "Added on" with the date it was added), "Continue from" strip, seasons and episodes (TV, anime), chapters (manga) or releases (movies), watched or read toggles                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Group       | A group clicked                                     | Under its name, the title you last made progress on and what its page says about that (last changed, or where you stopped). Its titles under Watch and Read, each as the same card as on the dashboard, and "Add to group". The header has Share (a link, with switches for listing it under Add → Group and for including entries you add) and, on a group copied from someone, a button that checks for what the creator added since                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Settings    | Settings clicked                                    | Cards for Appearance (theme light / dark / system, and accent presets), Shared groups (show or hide other people's), Backup (download your titles, progress, notes and groups as a JSON file; uploaded posters are left out; or restore such a file, which shows what it would add and only ever adds), installing the app, and the Account: picture (12 preset avatars, upload or remove), name, "Change password" (current, new and re-entered new, which signs out other devices; a Google-only account sees that Google manages its password instead), "Member since" for a real account, and "Delete account". Sign out is in the sidebar, not here                                                                                                                                                                                                                                                                                                                                                                                                           |

The landing page and its auth form are not part of the main pane. See "Landing page" above.

## Layout

### Mobile (375px and up)

- Top bar: menu button, current view title
- Sidebar is a slide-over drawer from the left, with a dimmed backdrop. A swipe in from the left edge (starting within 28px of it) opens it, and a swipe left on it closes it. While in the app, the browser's own sideways overscroll is switched off so it doesn't go back a page; the phone's own edge gesture can't be switched off by a page
- Main pane fills the screen
- Touch targets at least 44px

### Desktop (1024px and up)

- Sidebar on the left, resting as an icon strip. The mouse over it opens it above the page, and it closes shortly after leaving. A button at the left of a slim top bar keeps it open, taking its own room; the choice is remembered on the device. Touch screens use the button
- The top bar also has a home button (Dashboard), the "Search library" box ("/" focuses it) and "Add"
- In the icon strip the library list is compact, with round thumbnails and no visible scrollbar (it still scrolls)
- Main pane takes the rest, content centered with a max width
- Every screen but the Dashboard and Settings is wider on desktop: 85% of the main pane from 1024px, and never narrower than the narrow ones (a title, a group, All Library, Categories, Monthly and Add)

### Sidebar sections

Everything keeps the same place whether the sidebar is an icon strip or open: icons and round thumbnails are left-aligned on one line, rows and headings have the same heights, and opening only reveals the words, so nothing moves.

1. **Top:** the logo and "Continuum" (the mark alone in the icon strip). It goes to the Dashboard and has no hover effect; while on the Dashboard it is not a button
2. **Links:** All Library, Categories and Monthly (the icon alone in the strip), as pill-shaped rows
3. **Lists** (one scrolling area; each has a heading with an icon, which stands in for the name in the strip, and no heading when empty):
   - **Recently updated:** titles and groups you last marked something in, latest first. Adding a title doesn't count. Up to 10, or fewer when "Newly added" has some (the two share about 11 rows, and this one never drops below 6)
   - **Newly added:** titles added in the last 30 days that you haven't marked anything in yet, newest first, up to 3. Marking one moves it to Recently updated; after 30 days it drops out (it is still in All Library)

   Rows have a round thumbnail and a pill highlight; in the strip the active one is marked with a grey circle round its thumbnail. Searching and adding are in the top bar at every width. From 1024px its right side has a "Search library" box that lists matches from your own library underneath as you type (titles, group names, notes and the names of films in movie lists and collections, which the result then shows; no requests; with no match it offers to add those words; Escape closes) and an "Add" button that opens Add. Below 1024px (tapping the search icon focuses the box within the tap, so the keyboard opens at once) the top bar has a home button (Dashboard) beside the menu button, hidden on the Dashboard itself, which is the only screen with a title in the bar ("Dashboard"), and on its right the search icon, which opens a panel from the top that filters the library (it ends above the keyboard; the first swipe puts the keyboard away and only the list scrolls), and ＋ for Add.

4. **Bottom:** an "Admin" link (admins only), "Sign out" (which asks first; a demo is warned it can't be signed back in to), then the account row (picture, name and a small cog), which opens Settings. In the strip they are icons only

**Install suggestion:** from the second visit, a small card at the bottom offers to install the app ("Install" where the browser can do it, the Share → Add to Home Screen steps on iPhone and iPad). "Not now" hides it for 30 days. Never shown to demo accounts or once installed.

## Component tree

```
LandingPage
└── main
    ├── banner section      (WaveBackground, LandingTopBar, Hero, AuthCard)
    │   └── Hero            (headline, paragraph, FeatureRow, Showcase)
    ├── PainPoints          (three rows: TitlePreview / chapter list / LibraryPreview)
    ├── AppPicture          (LazyAppPreview > AppPreview, or saved screenshots)
    ├── KeepYourPlace       (two cards with PlaceDemos)
    ├── HowItWorks          (StepCard x3)
    └── ClosingCta
LandingFooter

AppShell
├── Sidebar
│   ├── SidebarHeader        (SidebarLogo)
│   ├── SidebarLink x3       (All Library, Categories, Monthly)
│   ├── LibraryList x2       (Recently updated, Newly added; each a list of LibraryItem)
│   └── SidebarFooter        (admin link, sign out, account row)
├── DesktopTopBar / MobileTopBar  (home button, search, Add)
└── MainPane
    ├── EmptyView
    ├── LibraryView          (StatusSwitch, filters, LayoutToggle, TitleGrid)
    ├── CategoriesView
    ├── MonthlyView          (MonthPicker, kind switch, LayoutToggle, TitleGrid)
    ├── SearchView           (SearchBox, SearchResults > ResultCard, CustomMediaForm)
    ├── MediaView            (MediaHeader > PosterButton, PosterViewer; ContinueFrom, SeasonList > SeasonGroup, or EntryList, then GroupedEntries > EntryRow)
    ├── HomeView             (MediaCard tiles or ContinueList rows)
    ├── GroupView            (GroupHeader > GroupShare, GroupUpdates; title cards or rows)
    └── SettingsView         (ThemePicker, AccentPicker, SharedGroupsCard, BackupCard, InstallCard, AccountCard)
```

## Shared UI components (`components/ui`)

Button, IconButton, Checkbox (watched toggle), Input, Select, SegmentedControl (the switch used by Sign in / Sign up and the status and kind switches), Badge, EmptyState, Skeleton, Avatar, Drawer (swipe left to close), ConfirmDialog, LogoutDialog, StatusMark (expands to a word on hover). Each uses tokens only and accepts a `className`.

The brand lives in `components/brand`: `LogoMark` (a ring open on the right with a pin and a faint dotted path; a tile in the accent colour, or the mark alone in the text colour), `Logo` (mark and name as a link home) and `Wordmark`. The name and the h1 and h2 headings use Plus Jakarta Sans; everything else is Inter. The favicon set is neutral black and white (`icon.svg` follows the browser's light or dark theme, plus `favicon.ico` and `apple-icon.png`), because a file can't read the page's accent.

## Folder structure

```
src/
├── app/                      pages: /, /app, /share/[token], /admin, (info), and APIs
├── components/
│   ├── landing/              the landing page
│   ├── auth/                 sign in, sign up, Google, demo
│   ├── brand/                LogoMark, Logo
│   ├── layout/               AppShell, Sidebar, top bars, MainPane
│   ├── views/                one per screen in the main pane
│   ├── home/                 dashboard rows and shared presets
│   ├── group/                group page, sharing and updates
│   ├── library/              cards, filters, pagination
│   ├── media/                a title's page
│   ├── monthly/              month switcher and day groups
│   ├── search/               search and "Add your own"
│   ├── share/                the shared group page, import and report
│   ├── shared-groups/        lists of shared groups
│   ├── settings/             Settings cards
│   ├── admin/                the admin page
│   ├── info/                 information and problem pages
│   └── ui/                   shared controls
├── context/                  theme, view, library and sign-in state
├── server/                   database, sign-in, saving, search, sharing, admin
├── types/
└── lib/                      shared helpers
```

## State

- `AuthProvider`: the signed-in user from Better Auth; log out waits for unsent changes
- `ViewProvider`: which view is active and which item is selected. In the app it is kept in the address after `#` (see Routes) and Back and Forward move between screens; the landing page's picture of the app keeps it in memory
- `LibraryProvider`: the library loaded from the account; changes apply at once and are saved in order (see `docs/backend-schema.md`). It is fetched again in place, without a page reload and after waiting for unsent changes, when the user returns to the app after more than 5 minutes away (a reload otherwise comes back to the same screen because of the address)
- `ThemeProvider`: mode and accent, saved to localStorage; `ThemeSync` also keeps them on the account (the account's choice wins on sign-in), so they follow the user to another browser

## Behaviors to design

- Poster: tapping the poster on a title opens the choices ("Add poster" on the placeholder, a pencil on an existing poster); the ⋮ menu has the same. The dialog is large (up to 56rem wide and nearly the screen's height; two to four posters a row), only the pictures scroll, and it first finds one online on pressing Search, and last uploads from the device (trimmed to 2:3, shrunk in the browser, private). Online: TMDB for watchable types, Open Library for novels and own "read" types, volume covers from Open Library plus TMDB artwork for manga, manhwa and manhua; upload only for other types. "Reset to original" when you chose one
- On a title's page, tapping the poster itself opens it larger; only the pencil in its corner opens the choices (hidden until hover or keyboard focus, always shown on touch screens). With no poster yet, the whole thumbnail says "Add poster". The poster is shown whole in its own 2:3 shape, 128px wide on phones, 160px from 640px, 240px from 1024px
- The enlarged poster (`PosterViewer`) is whole, never cropped: 90% of the screen's height and at most 90% of its width on a phone, 80% of the height from 640px. A Close button sits at its top right and the pencil at its bottom right. Pinch or double-tap zooms (up to 4 times), one finger moves a zoomed poster, and a pull down closes it when not zoomed; with a mouse the wheel zooms where the pointer is, a drag moves it and a double click zooms. Escape or a tap outside closes it
- The choices window is 90% of a phone's width and height. In "Find online", a result that is the poster the title already has is greyed out and marked "In use"
- From 1024px, every title's page, reading ones and your own included, shows a larger poster (240px wide) on their page, with the details aligned to its top and what "More info" would say written out in place of the button (asked for when the page opens), small enough to match the poster's height: the description stops at three lines, with "Read more"
- Those facts are a grid with each label above its value (two columns, three from 1280px when there are more than four), and the blocks share spare height equally. On wide screens they match the poster; narrower ones may run a little past it
- Searched titles have a "More info" button (icon and text). It opens a dialog, with the "Data from …" link at the bottom, showing the description and what the source has: duration and release date (movie); episode length, seasons, episodes and first air date (TV); number of movies (collection); genres and status. Fetched when asked, not stored. Hand-added titles have none. In movie and collection lists, a release known on TMDB (listed by it, or added by search) also has "More info" in its ⋮ menu, showing the poster, description, duration, release date, genres and status. Each release can also hold a note ("Add note" / "Edit note") and, while unwatched, "Set where I stopped" (hours and minutes, up to the film's length when known). The row shows "50m of 1h 43m" with a bar and up to two lines of the note, and "Continue watching from" adds "at 50m". Marking watched clears the time and keeps the note
- Below 1024px the public top bar has a "Sign in" link beside the theme button that goes to the sign-in / sign-up card (`/#sign-in`)
- Sign in is by email and password (confirmed by a link in an email, sent through Resend), or Google. There are no usernames
- Search covers TV, films and anime (TMDB, TVmaze) and manga, manhwa, manhua and Asian web and light novels (MangaUpdates). Titles named exactly what was typed come first, from both, then near spellings. A year after the words ("obsession 2026") shows only that year, unless it is part of the name or nothing is from it. Two or three words are also tried as one ("clay face" finds Clayface). When nothing matches as typed, close titles are looked for, with a line saying so. Adult and fan-made works aren't listed. "Add" on a comic or novel first asks "How many chapters so far?", filled in with the source's count when it has one. Compact checkboxes above the results (one sideways-scrolling line on phones) narrow them by type (a "select all" list: everything starts ticked, unticking one unticks "All", unticking "All" clears every box; only types found are offered, with counts). Western comics and novels are still added by hand
- A TV drama added from search starts with the tag K-Drama, C-Drama, J-Drama or Thai Drama, by its first country on TMDB. The type stays TV Series; the tag can be changed or removed and is never put back. TVmaze results and titles added earlier get none
- The ⋮ menu of an episode, chapter or release starts with when it was finished ("Watched Dec 1, 2026, 9:14 PM"), "date not recorded" after bulk marking, when its stopping time was set ("Stopped Dec 1, 2026, 12:55 PM"), or "Not watched yet"
- A title's page says under its labels what you did last: "Frozen Fever: last changed to watched on Dec 1, 2026, 12:10 PM" (or "… to read on …"), or "Frozen II: stopped at 1h 2m of 1h 43m · …", whichever is newer. A list names the entry (not after bulk marking); a single movie doesn't. With no time saved it says "date not recorded" once all is done
- Series and anime episodes (and other watched types) also have "Set where I stopped"
- The resume label follows the type: "Continue watching from", "Continue reading from", "Continue listening from" (own types marked "complete": "Continue from")
- Progress uses one set of icons everywhere (`StatusMark`): double check = done, bookmark = where you are, clock = not started. They are named Done, Ongoing and Not started everywhere, and on a PC the badge widens on hover to say its word beside the icon. Rows, season and range headers, title badge, strip, group rows, dashboard, sidebar and landing page. Unticked row toggles keep a ring
- Landing slider: it takes turns between something to watch and something to read: a movie, series and anime from TMDB's trending list, and this week's popular manga, manhwa and novel from MangaUpdates (covers required; nothing tagged adult, mature or ecchi). Without MangaUpdates it shows six from TMDB. Titles part-way through come first. It is a floating stack of three poster cards: the front one sharp and leaning slightly, the two behind smaller, tilted and blurred, each with a frosted rim. A card shows a label at the top right (Continue, the done word, or Saved), the title, type and year and, for part-way titles, a progress bar with its real share (from the real episode or chapter count), over a darkened foot; a line says the statuses are examples. Round arrows, dots and a pause button sit below; it also moves by swiping, the arrow keys, or clicking a card behind. It does not advance by itself on touch screens or for reduced motion. The episode preview shows three episodes from a popular series' latest season, the chapter preview an example place in a popular manhwa or manga from its real chapter count (Solo Leveling stands in until MangaUpdates answers), and the movie preview three long-known films (Inception, Arrival, The Hunger Games). Cached an hour; the slider is hidden if TMDB can't be reached
- The dashboard picture reuses the slider's titles, each with the release before its place and the one it points at, so the cards can say "Last watched" and "Continue from" as the app does. If fewer than two such titles load it shows the saved screenshots in `public/screens`
- "Custom type…" in Add your own: a name, what you do with it (watch, read, listen, complete) and what one part is called. It sets all the wording, and stays in the list while a title uses it
- Deleting a title or a group asks in a centred modal; Cancel is focused, Escape cancels, a backdrop tap does nothing
- The "series" type is labelled "TV Series" on screen
- Manhwa, manhua and novels work like manga: chapters, "read" wording, listed under "Read" in groups
- The landing page says plainly that Continuum is not a streaming site (under the headline and in the footer)
- Every list with more than one entry, including a single season, has an "Oldest first / Newest first" button. It reverses the seasons or ranges and the rows inside them (with one season, just its episodes), and moves the add button to the top, per title, for display only: "Continue from" still follows story order
- On the group screen, each title's card has "Mark watched / read", with Undo
- Every title's "Continue from" strip has the same button
- The sidebar's "Recently updated" lists the title or group you last marked watched or read first. Adding a title doesn't move it there; a title just added is under "Newly added" until something is marked
- "Mark all" sits on the season, range or list header line (shortened to "Mark all" / "Unmark all" on ranges)
- Hold a row's ⋮ (about a third of a second) and drag (other rows slide aside to show where it will land) to reorder within its season, range or list; "Move up" / "Move down" in the ⋮ menu do the same without dragging. Numbers stay with their entries, and "Continue from" follows the new order
- A ⋮ menu beside the title holds Rename (every type; titles you added can also change the year, searched ones keep the source's), Set tag, Add to or Remove from group, and Delete (only those that apply)
- A group holds any titles: one sidebar row, and an overview with "Watch" and "Read" sections showing your place in each. Progress and notes stay separate; nothing is synced
- Each title can have a tag (Original, OVA, Special, Live action, Fan-made, Spin-off or your own), apart from its type
- Same names are suggested, never grouped automatically. Titles join from their ⋮ menu, the overview's "Add to group", or by searching from there
- The group ⋮ menu renames, ungroups (keeping titles) or deletes it with its titles
- Watched or read rows get a soft accent-colored background and border, besides the checkbox
- "Add your own" under search: title, type, optional year, number of episodes / chapters / parts (movie: a watched checkbox), optional progress and notes. "Start at chapter 0" adds a number 0 before 1 (and then allows a total of 0). "Add episode / chapter" accepts 0 and decimals to two places (552.1, 552.2) too, and offers the next of the same kind
- Every title: each season or list has an add button, and each row a ⋮ menu: Rename, Move up, Move down, Delete (only those that apply). Series, anime and manga: "Add episode / chapter" (number, optional title). Movies and collections: "Add missing or unlisted" (search TMDB movies and shorts, or choose "Type it in instead" for a title and optional year; placed by year; only the title, year and whether it is a short are saved). A release says "Short film" (40 minutes or less) or "Movie" beside its date, and nothing when the running time isn't known. The running time comes from TMDB, or a Movie / Short film choice when typed in, and the ⋮ menu has "Mark as short film" or "Mark as movie"; a movie given a second one becomes a collection. Deleting offers Undo; one entry always stays
- On touch screens, "Add missing or unlisted" keeps the box being typed in above the keyboard: the page scrolls just far enough to put the form above it, adding only the room needed to do that
- Notes: shown only when a title has one; otherwise "Add note" in the title's ⋮ menu opens it. Text is kept only on "Save note"; saving it empty removes it. A saved note shows as text with a pencil ("Edit note") beside the Notes heading; http(s) and www addresses are clickable (new tab). Rendered as text only, never as HTML
- Any title can be deleted, after an in-page confirmation; your own titles can also have title and year edited
- Ticking an entry with unwatched ones before it offers "Mark all" for those; nothing is marked automatically
- Each open list, season or range has "Mark all watched" (or "unwatched" when complete)
- Bulk marking shows Undo, which restores the exact previous state; it lasts until dismissed, the next tick, or leaving the title. Bulk-marked entries get no watched date
- Lists or seasons with more than 100 entries are grouped in collapsible ranges of 100; the range holding "Continue from" starts open
- Coming back to the app after more than 5 minutes away fetches the library again in place (no page reload, so the screen, scroll position and open dialogs stay), picking up changes from another device. There is no Refresh button; a failed fetch is quiet and tried again on the next return
- Drawer opens and closes with menu button, backdrop tap and Escape, and on phones with a swipe in from the left edge and a swipe left
- Selecting a sidebar item closes the drawer on mobile
- "Continue from" shows the first unwatched episode after the last watched one; in a movie list, a partly watched film takes priority
- Marking an episode watched updates "Continue from" immediately
- Google button: redirects to Google; shows a loading state and an error if it is unavailable
- Google button styling follows Google's sign-in branding guidelines (official "G" logo and wording) when it becomes real; a placeholder icon is fine until then
- Signed-in user shows the Google avatar (if any) and name in the sidebar footer
- Auth form: switching between Sign in and Sign up keeps the email typed so far
- Auth form: validation, show / hide password, loading and error states
- Loading skeletons for search results and media view
- Empty and no-results states

## Sharing and moderation

- A shared group's page (`/share/<token>`) shows who shared it, its titles (never their progress or notes), "Import group to library" and "Report this group". Importing asks first, including whether to follow the creator's later additions
- A shared group is listed under Add → Group unless its owner turns that off, a name in it fails the word check, or it has been reported three times
- `/admin` has tabs for reports, groups, users and blocked emails, with search and pages. Users and reports show as a list, shared groups as a grid or a list. Reports show the date of the latest one and sort latest or oldest first. An admin can open a group, hide it from the public lists or show it there again, dismiss its reports, stop its sharing, block someone from sharing, ban them, and block an email from signing up. Privacy and Terms say what admins can see and do

## Deleting an account

"Delete account" sits last on the Account card, quiet so it isn't pressed by habit. Its window asks for the password (a Google account types DELETE, and signs in again first if the sign-in is over a day old). Afterwards the front page says "Your account was deleted."

## When something is wrong

An unknown address shows "Page not found", under the logo and name, with a link to the front page. A page that fails shows "Something went wrong" with "Try again" and that link; `global-error.tsx` does the same if the frame around every page fails. No error details are shown.

## The demo

"Try the demo" under the sign-in form opens a filled sample library without signing up. In it, Settings shows "Demo account" with no password or delete options, and pictures can't be uploaded. Logging out of a demo warns that it can't be signed back in to.

## Getting started from the landing page

Two ways in for someone new: "Try the demo" under the sign-in form and in the closing panel (and below 1024px also under the headline's description, on the first screen), and "Create account" in the closing panel, which switches the card to Sign up, scrolls to it and starts in the Name box. The phone's top-bar "Sign in" switches it back. Sign up states the password rule, says once a password is refused that there is no reset, and links Terms and Privacy.

On phones the form follows the slider inside the banner. The banner fills the first screen (headline, promises, slider and, from 1024px, the form); the slider's poster shrinks on shorter screens, and its controls shrink with it.
