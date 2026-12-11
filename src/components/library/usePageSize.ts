import { useSyncExternalStore } from "react";
import { DEFAULT_PAGE_SIZE, PAGE_SIZES } from "@/lib/paginate";

const KEY = "continuum-page-size";
const CHANGED = "continuum-page-size-change";

// Used where storage is blocked, so the choice still holds for this visit.
let fallback: number = DEFAULT_PAGE_SIZE;

const read = () => {
  try {
    const saved = Number(localStorage.getItem(KEY));
    return (PAGE_SIZES as readonly number[]).includes(saved)
      ? saved
      : DEFAULT_PAGE_SIZE;
  } catch {
    return fallback;
  }
};

/** How many titles a page shows, remembered on this device. */
export function usePageSize() {
  const size = useSyncExternalStore(
    (onChange) => {
      window.addEventListener(CHANGED, onChange);
      window.addEventListener("storage", onChange);
      return () => {
        window.removeEventListener(CHANGED, onChange);
        window.removeEventListener("storage", onChange);
      };
    },
    read,
    () => DEFAULT_PAGE_SIZE,
  );
  const setSize = (next: number) => {
    fallback = next;
    try {
      localStorage.setItem(KEY, String(next));
    } catch {}
    window.dispatchEvent(new Event(CHANGED));
  };
  return [size, setSize] as const;
}
