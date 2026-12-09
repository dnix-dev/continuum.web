import { useSyncExternalStore } from "react";
import { rememberLayout } from "@/lib/layoutCookie";

export type LibraryLayout = "list" | "grid";

/**
 * Which page asks. Every page of the app shares one list or grid choice, so
 * changing it on one changes it everywhere, the share page included.
 */
export type LayoutKey =
  | "library"
  | "search"
  | "collection"
  | "picker"
  | "home"
  | "group"
  | "shared"
  | "categories";

const KEY = "continuum-app-layout";
const CHANGED = "continuum-app-layout-change";
// The choice made on All Library before the pages shared one.
const LEGACY_KEY = "continuum-library-layout";

// Used where storage is blocked, so the choice still holds for this visit.
let fallback: LibraryLayout = "grid";

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Grid (the default) or list, remembered on this device for the whole app. */
export function useLayoutChoice(
  // Says which page asks; the choice itself is the same for all of them.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  name: LayoutKey = "library",
  /** What the server drew, where it read the cookie. */
  drawn?: LibraryLayout,
) {
  const layout = useSyncExternalStore(
    subscribe,
    () => {
      try {
        const saved =
          localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY_KEY);
        return saved === "list" || saved === "grid" ? saved : "grid";
      } catch {
        return fallback;
      }
    },
    () => drawn ?? "grid",
  );
  const setLayout = (next: LibraryLayout) => {
    fallback = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {}
    rememberLayout(next);
    window.dispatchEvent(new Event(CHANGED));
  };
  return [layout, setLayout] as const;
}

/** The All Library and Monthly pages share one choice. */
export const useLibraryLayout = () => useLayoutChoice("library");
