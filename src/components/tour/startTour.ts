import { driver, type DriveStep } from "driver.js";
import "driver.js/dist/driver.css";
import type { TourId } from "@/lib/tours";
import { finishTour } from "./tourState";

/** Each tour is remembered once seen, or closed, on the account (src/lib/tours.ts). */
export const TOUR_KEY = "welcome" satisfies TourId;

const DESKTOP = "(min-width: 1024px)";

/** The first element with this mark that is really on screen. */
function onScreen(name: string) {
  return [
    ...document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`),
  ].find((element) => {
    const box = element.getBoundingClientRect();
    return box.width > 0 && box.height > 0;
  });
}

function steps(): DriveStep[] {
  const desktop = window.matchMedia(DESKTOP).matches;
  const all: (DriveStep | null)[] = [
    {
      popover: {
        title: "Welcome to Continuum",
        description:
          "Keep track of where you left off in series, movies, anime, comics and novels. A quick look around takes under a minute.",
      },
    },
    desktop
      ? target("nav", {
          title: "Your library",
          description:
            "All Library, Categories and Monthly are here, with the titles you touched last just below.",
          side: "right",
          align: "start",
        })
      : target("menu", {
          title: "The menu",
          description:
            "Your library, categories and monthly activity, the titles you touched last, and your settings.",
          side: "bottom",
          align: "start",
        }),
    target("add", {
      title: "Add a title",
      description:
        "Search for a show, film, anime, manga or novel and add it. The Group tab brings in groups other people shared.",
      side: "bottom",
      align: "end",
    }),
    target("search", {
      title: "Search your library",
      description: desktop
        ? "Find anything you have already added. Press / to jump here from anywhere."
        : "Find anything you have already added.",
      side: "bottom",
      align: desktop ? "center" : "end",
    }),
    desktop
      ? target("account", {
          title: "Settings",
          description:
            "Light or dark, an accent colour, your account and a backup of your library are all here.",
          side: "right",
          align: "end",
        })
      : null,
  ];
  return all.filter((step): step is DriveStep => step !== null);
}

/** A step on a marked element, left out when that element isn't on screen. */
function target(
  name: string,
  popover: NonNullable<DriveStep["popover"]>,
): DriveStep | null {
  const element = onScreen(name);
  return element ? { element, popover } : null;
}

/** The group page: shown the first time a group is opened. */
export const GROUP_TOUR_KEY = "group" satisfies TourId;

/** A group copied from someone else: it can be kept in sync, or let go. */
export const IMPORTED_TOUR_KEY = "imported" satisfies TourId;

/** A list's page: shown the first time one is opened. */
export const LIST_TOUR_KEY = "list" satisfies TourId;

function listSteps(): DriveStep[] {
  const all = [
    target("group-name", {
      title: "Your list",
      description:
        "Picks in an order you choose, like a top 10. Double-click the name to rename it.",
      side: "bottom",
      align: "start",
    }),
    target("list-progress", {
      title: "How far you are",
      description: "How many of its titles you have finished.",
      side: "bottom",
      align: "start",
    }),
    target("list-reorder", {
      title: "Put them in order",
      description:
        "Drag a title by its handle, or use the arrows. Press Done when it looks right.",
      side: "bottom",
      align: "start",
    }),
    target("group-share", {
      title: "Share it",
      description:
        "Whoever adds your list gets it in your order, and can rearrange their own copy.",
      side: "bottom",
      align: "end",
    }),
    target("group-menu", {
      title: "More",
      description:
        "Show or hide the rank numbers, turn it back into a group, select titles to remove, or delete it.",
      side: "bottom",
      align: "end",
    }),
  ];
  return all.filter((step): step is DriveStep => step !== null);
}

function groupSteps(imported: boolean): DriveStep[] {
  const all: (DriveStep | null)[] = [
    target("group-name", {
      title: "Your group",
      description:
        "A group keeps related titles together. Double-click the name to rename it.",
      side: "bottom",
      align: "start",
    }),
    imported
      ? target("group-updates", {
          title: "Stay in sync",
          description:
            "This group came from its creator. Check here for titles and episodes they added since, and bring them in.",
          side: "bottom",
          align: "end",
        })
      : null,
    target("group-share", {
      title: "Share it",
      description:
        "Get a link, or list the group so other people can find it and add its titles to their own library.",
      side: "bottom",
      align: "end",
    }),
    target("group-menu", {
      title: "More",
      description: imported
        ? "Select titles to remove, unlink the group from its creator so it stops following them, or delete it."
        : "Select titles to remove, or delete the group on its own or with its titles.",
      side: "bottom",
      align: "end",
    }),
  ];
  return all.filter((step): step is DriveStep => step !== null);
}

/** The Add to group dialog: shown the first time it opens. */
export const PICKER_TOUR_KEY = "picker" satisfies TourId;

function pickerSteps(): DriveStep[] {
  const all = [
    target("picker-list", {
      title: "Pick groups",
      description:
        "Tick one or more groups to put this title in. A title can be in several at once.",
      side: "top",
      align: "center",
    }),
    target("picker-new", {
      title: "Start a new group",
      description:
        "Or start one with this title. It begins with the title's name, and you can type your own. This is off while a group is ticked.",
      side: "top",
      align: "start",
    }),
    target("picker-add", {
      title: "Add it",
      description: "Once you have ticked a group, this adds the title to it.",
      side: "top",
      align: "end",
    }),
  ];
  return all.filter((step): step is DriveStep => step !== null);
}

/** Walks through the Add to group dialog, once. */
export function startPickerTour() {
  run(pickerSteps(), PICKER_TOUR_KEY);
}

/** The Add page: shown the first time it opens. */
export const ADD_TOUR_KEY = "add" satisfies TourId;

function addSteps(): DriveStep[] {
  const all = [
    target("add-search", {
      title: "Search",
      description:
        "Type a show, film, anime, manga, comic or novel. Results appear as you type; Enter searches right away.",
      side: "bottom",
      align: "start",
    }),
    target("add-scope", {
      title: "Where to look",
      description:
        "Search everything, only TV and film, or only books. The Group tab finds groups other people shared, to add all their titles at once.",
      side: "bottom",
      align: "end",
    }),
    target("add-own", {
      title: "Not listed?",
      description: "Add your own title by hand and track it like any other.",
      side: "top",
      align: "center",
    }),
  ];
  return all.filter((step): step is DriveStep => step !== null);
}

/** Walks through the Add page, once. */
export function startAddTour() {
  run(addSteps(), ADD_TOUR_KEY);
}

/** A TV series, anime or movie page: shown the first time one opens. */
export const TITLE_TOUR_KEY = "title" satisfies TourId;

export type TitleKind = "series" | "movie" | "reading";

function titleSteps(kind: TitleKind): DriveStep[] {
  const movie = kind === "movie";
  const reading = kind === "reading";
  const all = [
    target("title-status", {
      title: "Where you are",
      description: movie
        ? "Not started, or watched. It updates as you mark the film."
        : reading
          ? "Not started, ongoing or done, with how many chapters you have read."
          : "Not started, ongoing or done, with how many episodes you have watched.",
      side: "bottom",
      align: "start",
    }),
    movie
      ? null
      : target("title-next", {
          title: "Pick up where you left off",
          description: reading
            ? "The last chapter you read and the one to read next. Mark read logs it in one tap."
            : "The last episode you watched and the one to watch next. Mark watched logs it in one tap.",
          side: "bottom",
          align: "center",
        }),
    target("title-entries", {
      title: movie
        ? "Mark it watched"
        : reading
          ? "Your chapters"
          : "Your episodes",
      description: movie
        ? "Mark the film watched here, and set the date you watched it."
        : reading
          ? "Tap a chapter to mark it read, and open a range to see its chapters. Mark all does a whole range."
          : "Tap an episode to mark it watched, and open a season to see its episodes. Mark all watched does a whole season.",
      side: "top",
      align: "center",
    }),
    target("title-groups", {
      title: "Groups",
      description:
        "Keep related titles together, like a series and its films, or a manga and its anime. This shows the groups this title is in, or lets you add it to one.",
      side: "bottom",
      align: "start",
    }),
    target("title-note", {
      title: "Notes",
      description:
        "Reminders, thoughts or a related link, kept with this title.",
      side: "top",
      align: "center",
    }),
  ];
  return all.filter((step): step is DriveStep => step !== null);
}

/** Walks through a TV series, anime, movie or reading title page, once. */
export function startTitleTour(kind: TitleKind) {
  run(titleSteps(kind), TITLE_TOUR_KEY);
}

/** The Library page: shown the first time it opens. */
export const LIBRARY_TOUR_KEY = "library" satisfies TourId;

function librarySteps(): DriveStep[] {
  const all = [
    target("lib-status", {
      title: "Show by progress",
      description:
        "Everything, only what you are in the middle of, what is done, or what you have not started. Each tab counts its titles.",
      side: "bottom",
      align: "start",
    }),
    target("lib-filters", {
      title: "Filter",
      description:
        "Narrow the list by type, year, group or tag. They work together, and you can clear them all at once.",
      side: "bottom",
      align: "start",
    }),
    target("lib-sort", {
      title: "Sort",
      description: "Recently updated, recently added, A to Z, or by year.",
      side: "bottom",
      align: "end",
    }),
    target("lib-layout", {
      title: "List or grid",
      description: window.matchMedia(DESKTOP).matches
        ? "Switch how titles are shown. Press L for the list or G for the grid."
        : "Switch between a list and a grid.",
      side: "bottom",
      align: "end",
    }),
  ];
  return all.filter((step): step is DriveStep => step !== null);
}

/** Walks through the Library page, once. */
export function startLibraryTour() {
  run(librarySteps(), LIBRARY_TOUR_KEY);
}

/** The Monthly page: shown the first time it opens. */
export const MONTHLY_TOUR_KEY = "monthly" satisfies TourId;

function monthlySteps(): DriveStep[] {
  const all = [
    target("mon-month", {
      title: "Pick a month",
      description:
        "Step through the months with the arrows, open the picker to jump to one, or press This month to come back.",
      side: "bottom",
      align: "start",
    }),
    target("mon-totals", {
      title: "The month at a glance",
      description:
        "How many titles you marked, and how many you watched or read.",
      side: "bottom",
      align: "end",
    }),
    target("mon-kind", {
      title: "Watched or read",
      description:
        "Show everything you marked that month, or only what you watched or read.",
      side: "bottom",
      align: "start",
    }),
    target("mon-view", {
      title: "Sort and layout",
      description:
        "Change the order inside each day, and switch between a list and a grid.",
      side: "bottom",
      align: "end",
    }),
    target("mon-days", {
      title: "Day by day",
      description:
        "What you marked on each day, newest first, with how many episodes or chapters you did that day.",
      side: "top",
      align: "center",
    }),
  ];
  return all.filter((step): step is DriveStep => step !== null);
}

/** Walks through the Monthly page, once. */
export function startMonthlyTour() {
  run(monthlySteps(), MONTHLY_TOUR_KEY);
}

/** The Categories page: shown the first time it opens. */
export const CATEGORIES_TOUR_KEY = "categories" satisfies TourId;

function categoriesSteps(): DriveStep[] {
  const all = [
    target("cat-cards", {
      title: "Your titles by type",
      description:
        "One card for each type you have, such as TV series, anime or manga, with how many titles are done, ongoing or not started. Open one to see just those titles.",
      side: "bottom",
      align: "start",
    }),
    target("cat-groups", {
      title: "Groups",
      description:
        "Every title you have put in a group, together. Open it to see just those titles.",
      side: "bottom",
      align: "start",
    }),
    target("cat-layout", {
      title: "List or grid",
      description: window.matchMedia(DESKTOP).matches
        ? "Switch how the cards are shown. Press L for the list or G for the grid."
        : "Switch between a list and a grid.",
      side: "bottom",
      align: "end",
    }),
  ];
  return all.filter((step): step is DriveStep => step !== null);
}

/** Walks through the Categories page, once. */
export function startCategoriesTour() {
  run(categoriesSteps(), CATEGORIES_TOUR_KEY);
}

/** The Settings page: shown the first time it opens. */
export const SETTINGS_TOUR_KEY = "settings" satisfies TourId;

function settingsSteps(): DriveStep[] {
  const all = [
    target("settings-appearance", {
      title: "Appearance",
      description:
        "Light or dark, and an accent colour. They apply at once and are saved on this device.",
      side: "bottom",
      align: "start",
    }),
    target("settings-shared-groups", {
      title: "Shared groups",
      description:
        "Choose whether groups shared by other people show up when you add titles. Your own sharing isn't affected.",
      side: "top",
      align: "center",
    }),
    target("settings-backup", {
      title: "Backup",
      description:
        "Download your titles, progress, notes and groups as a file, or add one back.",
      side: "top",
      align: "center",
    }),
    target("settings-account", {
      title: "Your account",
      description:
        "Your name, photo and password. You can also delete your account from here.",
      side: "top",
      align: "center",
    }),
  ];
  return all.filter((step): step is DriveStep => step !== null);
}

/** Walks through the Settings page, once. */
export function startSettingsTour() {
  run(settingsSteps(), SETTINGS_TOUR_KEY);
}

/** The Home page, once there is something on it: shown the first time. */
export const HOME_TOUR_KEY = "home" satisfies TourId;

function homeSteps(): DriveStep[] {
  const all = [
    target("home-continue", {
      title: "Pick up where you left off",
      description:
        "The titles you have started, with what is next. Tap the check beside one to mark it without opening the title.",
      side: "bottom",
      align: "start",
    }),
    target("home-layout", {
      title: "List or grid",
      description: window.matchMedia(DESKTOP).matches
        ? "One choice for every row on this page. Press L for the list or G for the grid."
        : "One choice for every row on this page.",
      side: "bottom",
      align: "end",
    }),
    target("home-added", {
      title: "Newly added",
      description:
        "What you added lately, ready to start. Opening one shows its page.",
      side: "top",
      align: "start",
    }),
    target("home-done", {
      title: "Done and caught up",
      description: "Titles you have finished, or are up to date with.",
      side: "top",
      align: "start",
    }),
  ];
  return all.filter((step): step is DriveStep => step !== null);
}

/** Walks through the Home page, once. */
export function startHomeTour() {
  run(homeSteps(), HOME_TOUR_KEY);
}

/** The desktop library search box: shown the first time it is clicked into. */
export const SEARCH_TOUR_KEY = "search" satisfies TourId;

function searchSteps(): DriveStep[] {
  const all = [
    target("search", {
      title: "Search your library",
      description:
        "Type to find a title you have saved. Use the arrow keys and Enter to open one, and Esc to clear the box.",
      side: "bottom",
      align: "center",
    }),
    target("add", {
      title: "Not saved yet?",
      description:
        "Press Enter with no row picked, or choose Search all titles to add under the box, to look it up online and add it.",
      side: "bottom",
      align: "end",
    }),
  ];
  return all.filter((step): step is DriveStep => step !== null);
}

/** Walks through the library search box, once. */
export function startSearchTour() {
  run(searchSteps(), SEARCH_TOUR_KEY);
}

/** Walks a new user through the app. Remembers that it has, even if it is closed early. */
export function startTour() {
  run(steps(), TOUR_KEY);
}

/** Walks through a list's page, once. */
export function startListTour() {
  run(listSteps(), LIST_TOUR_KEY);
}

/** Walks through a group page, once. */
export function startGroupTour(imported = false) {
  run(groupSteps(imported), imported ? IMPORTED_TOUR_KEY : GROUP_TOUR_KEY);
}

function run(tourSteps: DriveStep[], key: TourId) {
  if (!tourSteps.length) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tour = driver({
    steps: tourSteps,
    popoverClass: "continuum-tour",
    showProgress: true,
    progressText: "{{current}} of {{total}}",
    nextBtnText: "Next",
    prevBtnText: "Back",
    doneBtnText: "Done",
    // The tour explains what is lit; a pointer resting on it (after the page
    // scrolls to it) must not open its menus or press its buttons.
    disableActiveInteraction: true,
    stagePadding: 6,
    stageRadius: 12,
    overlayOpacity: 0.55,
    animate: !reduced,
    smoothScroll: !reduced,
    onDestroyed: () => {
      finishTour(key);
    },
  });
  tour.drive();
}
