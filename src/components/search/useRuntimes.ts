import { useEffect, useRef, useState } from "react";
import { fetchRuntimes } from "@/app/app/actions";
import type { SearchResult } from "@/types/media";

const DELAY_MS = 1000;

/**
 * Running times for the movies found, in minutes by result id. Asked for after
 * the results are shown, since TMDB's search doesn't include them, and once
 * for each movie.
 */
export function useRuntimes(results: SearchResult[]) {
  const [runtimes, setRuntimes] = useState<Record<string, number>>({});
  // Movies already answered, including those with no known length.
  const answered = useRef(new Set<string>());
  const wanted = results
    .filter((result) => result.type === "movie")
    .map((result) => result.id)
    .join();

  useEffect(() => {
    const ids = wanted.split(",").filter((id) => id.startsWith("tmdb:"));
    const missing = ids.filter((id) => !answered.current.has(id));
    if (!missing.length) return;
    // A moment's wait, so results about to be replaced cost nothing.
    const timer = setTimeout(async () => {
      const found = await fetchRuntimes(missing).catch(() => null);
      if (!found) return;
      for (const id of missing) answered.current.add(id);
      // Kept even if the results have changed: they're keyed by movie.
      setRuntimes((known) => ({ ...known, ...found }));
    }, DELAY_MS);
    return () => clearTimeout(timer);
  }, [wanted]);

  return runtimes;
}
