import { useSyncExternalStore } from "react";

const KEY = "continuum-sidebar-sections";
const CHANGED = "continuum-sidebar-sections-change";

type Closed = string[];

// Used where storage is blocked, so the choice still holds for this visit.
let fallback: Closed = [];

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return JSON.stringify(fallback);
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

/** Which of the sidebar's sections are folded, remembered on this device. */
export function useSidebarSections() {
  const text = useSyncExternalStore(subscribe, read, () => "[]");
  let closed: Closed;
  try {
    closed = JSON.parse(text) as Closed;
  } catch {
    closed = [];
  }
  const toggle = (name: string) => {
    const next = closed.includes(name)
      ? closed.filter((one) => one !== name)
      : [...closed, name];
    fallback = next;
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    window.dispatchEvent(new Event(CHANGED));
  };
  return { isOpen: (name: string) => !closed.includes(name), toggle };
}
