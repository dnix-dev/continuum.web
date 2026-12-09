import { useSyncExternalStore } from "react";

export type LibraryLayout = "list" | "grid";

/** Which page's choice: each remembers its own list or grid. */
export type LayoutKey =
  | "library"
  | "search"
  | "collection"
  | "picker"
  | "home"
  | "group"
  | "shared"
  | "categories";

const keyOf = (name: LayoutKey) => `continuum-${name}-layout`;
const changedOf = (name: LayoutKey) => `continuum-${name}-layout-change`;

// Used where storage is blocked, so the choice still holds for this visit.
const fallback: Record<LayoutKey, LibraryLayout> = {
  library: "grid",
  search: "grid",
  collection: "list",
  picker: "grid",
  home: "grid",
  group: "grid",
  shared: "list",
  categories: "grid",
};
// What a page shows until a choice is made.
const FIRST: Record<LayoutKey, LibraryLayout> = { ...fallback };

function subscribe(name: LayoutKey, onChange: () => void) {
  window.addEventListener(changedOf(name), onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(changedOf(name), onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Grid (the default) or list, remembered on this device for each page. */
export function useLayoutChoice(
  name: LayoutKey = "library",
  /** What the server drew, where it read the cookie. */
  drawn?: LibraryLayout,
) {
  const layout = useSyncExternalStore(
    (onChange) => subscribe(name, onChange),
    () => {
      try {
        const saved = localStorage.getItem(keyOf(name));
        return saved === "list" || saved === "grid" ? saved : FIRST[name];
      } catch {
        return fallback[name];
      }
    },
    () => drawn ?? FIRST[name],
  );
  const setLayout = (next: LibraryLayout) => {
    fallback[name] = next;
    try {
      localStorage.setItem(keyOf(name), next);
    } catch {}
    window.dispatchEvent(new Event(changedOf(name)));
  };
  return [layout, setLayout] as const;
}

/** The All Library and Monthly pages share one choice. */
export const useLibraryLayout = () => useLayoutChoice("library");
