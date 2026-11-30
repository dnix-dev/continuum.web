import { useEffect, useState } from "react";
import { searchTitles } from "@/app/app/actions";
import type { SearchResult } from "@/types/media";

// Waits for a pause in typing before asking the sources.
const DELAY_MS = 600;

export type SearchState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error" }
  | { status: "done"; results: SearchResult[] };

export function useTitleSearch(query: string, attempt: number): SearchState {
  const term = query.trim();
  const request = `${attempt}:${term}`;
  const [answer, setAnswer] = useState<{
    request: string;
    results: SearchResult[] | null;
  }>();

  useEffect(() => {
    if (!term) return;
    let current = true;
    const timer = setTimeout(async () => {
      const results = await searchTitles(term).catch(() => null);
      // A slower, older search must not replace a newer one.
      if (current) setAnswer({ request, results });
    }, DELAY_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [term, request]);

  if (!term) return { status: "idle" };
  if (answer?.request !== request) return { status: "loading" };
  if (!answer.results) return { status: "error" };
  return { status: "done", results: answer.results };
}
