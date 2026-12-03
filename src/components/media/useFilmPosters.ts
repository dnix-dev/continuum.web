"use client";

import { useEffect, useRef, useState } from "react";
import { fetchFilmPosters } from "@/app/app/actions";

/** Poster addresses for films by TMDB id, asked for once each. */
export function useFilmPosters(tmdbIds: number[]) {
  const [posters, setPosters] = useState<Record<string, string>>({});
  // Films asked about already, so each is asked once.
  const asked = useRef(new Set<number>());
  const wanted = tmdbIds.join(",");

  useEffect(() => {
    const missing = wanted
      .split(",")
      .filter(Boolean)
      .map(Number)
      .filter((id) => !asked.current.has(id));
    if (!missing.length) return;
    for (const id of missing) asked.current.add(id);
    const forget = () => {
      // Not asked after all, so they can be asked another time.
      for (const id of missing) asked.current.delete(id);
    };
    fetchFilmPosters(missing).then((found) => {
      if (!found) return forget();
      setPosters((known) => ({ ...known, ...found }));
    }, forget);
  }, [wanted]);

  return posters;
}
