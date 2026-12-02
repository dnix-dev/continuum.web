import { useSyncExternalStore } from "react";

export type LibraryLayout = "list" | "grid";

const KEY = "continuum-library-layout";
const CHANGED = "continuum-library-layout-change";

// Used where storage is blocked, so the choice still holds for this visit.
let fallback: LibraryLayout = "grid";

function read(): LibraryLayout {
  try {
    return localStorage.getItem(KEY) === "list" ? "list" : "grid";
  } catch {
    return fallback;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Grid (the default) or list for the All library page, remembered on this device. */
export function useLibraryLayout() {
  const layout = useSyncExternalStore(subscribe, read, () => "grid" as const);
  const setLayout = (next: LibraryLayout) => {
    fallback = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {}
    window.dispatchEvent(new Event(CHANGED));
  };
  return [layout, setLayout] as const;
}
