import { useSyncExternalStore } from "react";

const KEY = "continuum-sidebar";
const CHANGED = "continuum-sidebar-change";

// Used where storage is blocked, so the choice still holds for this visit.
let fallback = false;

function read() {
  try {
    return localStorage.getItem(KEY) === "open";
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

/** Whether the desktop sidebar is kept open, remembered on this device. */
export function useSidebarPin() {
  const pinned = useSyncExternalStore(subscribe, read, () => false);
  const setPinned = (next: boolean) => {
    fallback = next;
    try {
      localStorage.setItem(KEY, next ? "open" : "closed");
    } catch {}
    window.dispatchEvent(new Event(CHANGED));
  };
  return [pinned, setPinned] as const;
}
