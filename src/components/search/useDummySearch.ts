import { useEffect, useState } from "react";
import { searchDummy } from "@/lib/searchDummy";
import type { SearchResult } from "@/types/media";

// Fake delay so the skeleton can be designed.
const DELAY_MS = 700;

export type SearchState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error" }
  | { status: "done"; results: SearchResult[] };

export function useDummySearch(query: string, attempt: number): SearchState {
  const term = query.trim().toLowerCase();
  const request = `${attempt}:${term}`;
  const [answered, setAnswered] = useState("");

  useEffect(() => {
    if (!term) return;
    const timer = setTimeout(() => setAnswered(request), DELAY_MS);
    return () => clearTimeout(timer);
  }, [term, request]);

  if (!term) return { status: "idle" };
  if (answered !== request) return { status: "loading" };
  if (term === "error") return { status: "error" };
  return { status: "done", results: searchDummy(term) };
}
