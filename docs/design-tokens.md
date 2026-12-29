# Design tokens

All colors, radii, shadows and spacing come from CSS variables. Components never hard-code values. A theme is a swapped set of values.

The landing page (`/`) and the app (`/app`) use the same tokens, themes and accent presets.

## How themes work

- **Mode** (light / dark / system) is set with `data-mode="light|dark"` on `<html>`. "System" follows the device setting and resolves to one of the two.
- **Accent** is set with `data-accent="blue|purple|orange|pink|maroon|teal|graphite"` on `<html>`
- Mode and accent are independent, so any accent works in any mode
- Both are saved to localStorage (UI stage). A small inline script in the layout sets them before first paint to avoid a flash.
- Adding a new accent or theme means adding one block of values, with no component changes

## Mode tokens (change with light / dark)

| Token                                       | Purpose                                                                          |
| ------------------------------------------- | -------------------------------------------------------------------------------- |
| `--bg`                                      | Page background                                                                  |
| `--surface`                                 | Cards, panels, sidebar                                                           |
| `--surface-raised`                          | Drawer, popovers, modals                                                         |
| `--surface-glass`                           | Translucent surfaces (used with backdrop blur)                                   |
| `--text`                                    | Primary text                                                                     |
| `--text-secondary`                          | Supporting text                                                                  |
| `--text-muted`                              | Placeholders, captions                                                           |
| `--border`                                  | Hairline borders                                                                 |
| `--field-border`                            | Edges of boxes to type in (3:1 or better); at part strength on secondary buttons |
| `--hover`                                   | Hover and pressed backgrounds                                                    |
| `--selected`                                | Selected row background                                                          |
| `--backdrop`                                | Dimmed layer behind the drawer                                                   |
| `--danger`, `--on-danger`                   | Error text and borders; destructive button background and its text               |
| `--done-bg`, `--done-border`                | Soft tint of the active accent on watched or read rows                           |
| `--shadow-sm`, `--shadow-md`, `--shadow-lg` | Elevation                                                                        |
| `--shadow-faq`                              | The hairline and low lift of a card on the FAQ page                              |

## Accent tokens (change with accent preset)

| Token            | Purpose                                    |
| ---------------- | ------------------------------------------ |
| `--accent`       | Buttons, active states, checkboxes         |
| `--accent-hover` | Hover state of accent                      |
| `--accent-soft`  | Tinted backgrounds (selected item, badges) |
| `--on-accent`    | Text and icons on accent                   |

## Shared tokens (do not change per theme)

| Token                                                  | Value idea                                                                                                                                                              |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--radius-sm`                                          | 8px                                                                                                                                                                     |
| `--radius-md`                                          | 12px                                                                                                                                                                    |
| `--radius-lg`                                          | 20px                                                                                                                                                                    |
| `--space-*`                                            | 4px scale (4, 8, 12, 16, 24, 32)                                                                                                                                        |
| `--font-sans`                                          | Inter (self-hosted through `next/font`, set in `layout.tsx`), then the system stack: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif` |
| `--dur-fast` / `--dur-base`                            | 120ms / 240ms                                                                                                                                                           |
| `--ease`                                               | `cubic-bezier(0.2, 0.8, 0.2, 1)`                                                                                                                                        |
| `--sidebar-w` / `--sidebar-w-collapsed`                | 280px / 72px                                                                                                                                                            |
| `--text-caption` / `-body` / `-title` / `-large-title` | Type size steps                                                                                                                                                         |
| `--text-display-fluid`                                 | The landing page headline; grows with the screen width (28px on a phone, about 38px at 1440px, 42px at 1920px)                                                          |
| `--poster-1` to `--poster-5`, `--on-poster`            | Placeholder poster artwork                                                                                                                                              |

## Accent presets (starting list, easy to change)

Blue, purple, orange, pink, maroon, teal, graphite. Each defines `--accent`, `--accent-hover`, `--accent-soft`, `--on-accent` for both light and dark.

## Apple-like rules

- Generous spacing and rounded corners; no sharp 1px boxes
- Frosted glass (`--surface-glass` plus `backdrop-filter: blur`) only on the sidebar, drawer and top bars
- Shadows are soft and low-contrast
- Large touch targets (44px minimum)
- Transitions are short and ease out; respect `prefers-reduced-motion`
- Type: Inter, clear size steps (caption, body, title, large title), weights 400 / 500 / 600 only

## Tailwind v4 wiring

Tokens are declared in `globals.css` and exposed to Tailwind with `@theme` so utilities like `bg-surface`, `text-secondary` and `rounded-md` map to the variables. Remove TailAdmin's hard-coded palette from the theme.

## Accessibility

- Text on every surface and accent meets 4.5:1 contrast in both modes
- Visible focus ring using `--accent`
- Theme and accent pickers are keyboard operable
