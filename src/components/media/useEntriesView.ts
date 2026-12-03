import { useSyncExternalStore } from "react";

export type EntriesView = "list" | "grid";

const KEY = "continuum-entries-layout";
const CHANGED = "continuum-entries-layout-change";
/** Past this many entries, a list starts as a grid. */
const GRID_FROM = 31;

// Used where storage is blocked, so the choice still holds for this visit.
let remembered: EntriesView | "" = "";

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/**
 * Episodes and chapters as a list or a grid of numbers. One choice, kept on
 * this device; until it is made, long lists are a grid and short ones a list.
 */
export function useEntriesView(total: number) {
  const saved = useSyncExternalStore(
    subscribe,
    (): EntriesView | "" => {
      try {
        const value = localStorage.getItem(KEY);
        return value === "list" || value === "grid" ? value : remembered;
      } catch {
        return remembered;
      }
    },
    (): EntriesView | "" => "",
  );
  const view: EntriesView = saved || (total >= GRID_FROM ? "grid" : "list");
  const setView = (next: EntriesView) => {
    remembered = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {}
    window.dispatchEvent(new Event(CHANGED));
  };
  return [view, setView] as const;
}
