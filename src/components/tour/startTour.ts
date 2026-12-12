import { driver, type DriveStep } from "driver.js";
import "driver.js/dist/driver.css";

/** Set once the tour has been seen, or closed, on this device. */
export const TOUR_KEY = "continuum-tour-done";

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
export const GROUP_TOUR_KEY = "continuum-tour-group-done";

/** A group copied from someone else: it can be kept in sync, or let go. */
export const IMPORTED_TOUR_KEY = "continuum-tour-imported-done";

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
export const PICKER_TOUR_KEY = "continuum-tour-picker-done";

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

/** Walks a new user through the app. Remembers that it has, even if it is closed early. */
export function startTour() {
  run(steps(), TOUR_KEY);
}

/** Walks through a group page, once. */
export function startGroupTour(imported = false) {
  run(groupSteps(imported), imported ? IMPORTED_TOUR_KEY : GROUP_TOUR_KEY);
}

function run(tourSteps: DriveStep[], key: string) {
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
    stagePadding: 6,
    stageRadius: 12,
    overlayOpacity: 0.55,
    animate: !reduced,
    smoothScroll: !reduced,
    onDestroyed: () => {
      try {
        localStorage.setItem(key, "1");
      } catch {}
    },
  });
  tour.drive();
}
