import { useState } from "react";
import { parseScope, type SearchScope } from "@/lib/searchScope";

const KEY = "continuum.search-scope";

// Storage can be missing or blocked; the choice then lasts only this visit.
function stored() {
  try {
    return parseScope(window.localStorage.getItem(KEY));
  } catch {
    return "all";
  }
}

/** The All / Watch / Read choice, remembered on this device. */
export function useSearchScope() {
  const [scope, setScope] = useState<SearchScope>(stored);
  const choose = (next: SearchScope) => {
    setScope(next);
    try {
      window.localStorage.setItem(KEY, next);
    } catch {}
  };
  return [scope, choose] as const;
}
