import { useSyncExternalStore } from "react";

export type LibraryLayout = "list" | "grid";

/**
 * Which page asks. Every page of the app shares one list or grid choice, so
 * changing it on one changes it everywhere; only the public share page, which
 * people see without an account, keeps its own.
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

const scopeOf = (name: LayoutKey) => (name === "shared" ? "shared" : "app");
const keyOf = (name: LayoutKey) => `continuum-${scopeOf(name)}-layout`;
const changedOf = (name: LayoutKey) =>
  `continuum-${scopeOf(name)}-layout-change`;
// The choice made on All Library before the pages shared one.
const LEGACY_KEY = "continuum-library-layout";

// Used where storage is blocked, so the choice still holds for this visit.
const fallback: Record<"app" | "shared", LibraryLayout> = {
  app: "grid",
  shared: "grid",
};
// What a page shows until a choice is made.
const FIRST: Record<"app" | "shared", LibraryLayout> = { ...fallback };

function subscribe(name: LayoutKey, onChange: () => void) {
  window.addEventListener(changedOf(name), onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(changedOf(name), onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Grid (the default) or list, remembered on this device for the whole app. */
export function useLayoutChoice(
  name: LayoutKey = "library",
  /** What the server drew, where it read the cookie. */
  drawn?: LibraryLayout,
) {
  const scope = scopeOf(name);
  const layout = useSyncExternalStore(
    (onChange) => subscribe(name, onChange),
    () => {
      try {
        const saved =
          localStorage.getItem(keyOf(name)) ??
          (scope === "app" ? localStorage.getItem(LEGACY_KEY) : null);
        return saved === "list" || saved === "grid" ? saved : FIRST[scope];
      } catch {
        return fallback[scope];
      }
    },
    () => drawn ?? FIRST[scope],
  );
  const setLayout = (next: LibraryLayout) => {
    fallback[scope] = next;
    try {
      localStorage.setItem(keyOf(name), next);
    } catch {}
    window.dispatchEvent(new Event(changedOf(name)));
  };
  return [layout, setLayout] as const;
}

/** The All Library and Monthly pages share one choice. */
export const useLibraryLayout = () => useLayoutChoice("library");
