/**
 * Every tour, by id. An account remembers which ones it has finished, and an
 * admin can switch any of them off for everyone. Nothing here may import the
 * tour library, so the server can read it too.
 */
export const TOURS = [
  {
    id: "welcome",
    label: "First visit",
    about: "The welcome walk around the app. Other tours wait for it.",
  },
  { id: "home", label: "Home", about: "Pick up, newly added and done." },
  { id: "library", label: "Library", about: "Status, filters, sort, layout." },
  { id: "monthly", label: "Monthly", about: "The month's activity." },
  { id: "categories", label: "Categories", about: "Your categories." },
  { id: "settings", label: "Settings", about: "Appearance, backup, account." },
  { id: "add", label: "Add page", about: "Searching and adding titles." },
  { id: "search", label: "Library search", about: "The desktop search box." },
  {
    id: "title",
    label: "Title page",
    about: "A series, anime, movie or reading title.",
  },
  { id: "picker", label: "Add to group", about: "The Add to group dialog." },
  { id: "group", label: "Your group", about: "A group you made." },
  {
    id: "list",
    label: "List",
    about: "A list of picks in an order: numbers, reordering, progress.",
  },
  {
    id: "imported",
    label: "Imported group",
    about: "A group copied from someone, and keeping it in sync.",
  },
] as const;

export type TourId = (typeof TOURS)[number]["id"];

export const TOUR_IDS: readonly string[] = TOURS.map((tour) => tour.id);

export const isTourId = (value: unknown): value is TourId =>
  typeof value === "string" && TOUR_IDS.includes(value);

/** Where a device remembered the tour before accounts did. */
export const legacyKey = (id: TourId) =>
  id === "welcome" ? "continuum-tour-done" : `continuum-tour-${id}-done`;
