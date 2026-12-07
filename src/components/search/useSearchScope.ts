import { useState } from "react";
import { parseTab, type SearchTab } from "@/lib/searchScope";

const KEY = "continuum.search-scope";

// Storage can be missing or blocked; the choice then lasts only this visit.
function stored() {
  try {
    return parseTab(window.localStorage.getItem(KEY));
  } catch {
    return "all";
  }
}

/** The All / Watch / Read / Group choice, remembered on this device. */
export function useSearchScope() {
  const [scope, setScope] = useState<SearchTab>(stored);
  const choose = (next: SearchTab) => {
    setScope(next);
    try {
      window.localStorage.setItem(KEY, next);
    } catch {}
  };
  return [scope, choose] as const;
}
