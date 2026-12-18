import { useState } from "react";

const KEY = "continuum.search-exact";

// Storage can be missing or blocked; the choice then lasts only this visit.
function stored() {
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

/** The "Exact match" choice on the Add page, remembered on this device. */
export function useExactMatch() {
  const [exact, setExact] = useState(stored);
  const choose = (next: boolean) => {
    setExact(next);
    try {
      window.localStorage.setItem(KEY, next ? "1" : "0");
    } catch {}
  };
  return [exact, choose] as const;
}
