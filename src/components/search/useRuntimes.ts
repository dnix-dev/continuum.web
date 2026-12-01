import { useEffect, useRef, useState } from "react";
import { fetchRuntimes } from "@/app/app/actions";
import type { SearchResult } from "@/types/media";

const DELAY_MS = 1000;

/**
 * Running times for movies, in minutes by result id. Asked for after they are
 * on screen, since TMDB's search doesn't include them, and once for each.
 */
export function useRuntimes(results: SearchResult[]) {
  const [runtimes, setRuntimes] = useState<Record<string, number>>({});
  // Movies asked about already, including those with no known length.
  const asked = useRef(new Set<string>());
  const wanted = results
    .filter((result) => result.type === "movie")
    .map((result) => result.id)
    .join();

  useEffect(() => {
    const ids = wanted.split(",").filter((id) => id.startsWith("tmdb:"));
    const missing = ids.filter((id) => !asked.current.has(id));
    if (!missing.length) return;
    // A moment's wait, so results about to be replaced cost nothing.
    const timer = setTimeout(async () => {
      for (const id of missing) asked.current.add(id);
      const found = await fetchRuntimes(missing).catch(() => null);
      if (!found) {
        // Not asked after all, so they can be asked another time.
        for (const id of missing) asked.current.delete(id);
        return;
      }
      // Kept even if the results have changed: they're keyed by movie.
      setRuntimes((known) => ({ ...known, ...found }));
    }, DELAY_MS);
    return () => clearTimeout(timer);
  }, [wanted]);

  return runtimes;
}
