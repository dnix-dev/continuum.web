import { useEffect, useState } from "react";
import { searchTitles } from "@/app/app/actions";
import type { SearchScope } from "@/lib/searchScope";
import type { SearchResult } from "@/types/media";

// Waits for a pause in typing before asking the sources.
const DELAY_MS = 1000;
// Fewer letters than this are searched only on Enter.
export const MIN_LENGTH = 3;
const KEEP_MS = 10 * 60_000;

// Answers kept while the page is open, so going back to words costs nothing.
const answers = new Map<string, { at: number; results: SearchResult[] }>();

const keyOf = (scope: SearchScope, term: string) =>
  `${scope}:${term.toLowerCase()}`;

function remembered(key: string) {
  const hit = answers.get(key);
  return hit && Date.now() - hit.at < KEEP_MS ? hit.results : undefined;
}

export type SearchState =
  | { status: "idle" }
  /** Too short to search by itself. */
  | { status: "short" }
  | { status: "loading" }
  | { status: "error" }
  | { status: "done"; results: SearchResult[] };

export function useTitleSearch(
  query: string,
  attempt: number,
  /** The words Enter was last pressed on; searched at once. */
  entered: string,
  scope: SearchScope,
): SearchState {
  const term = query.trim();
  const asked = term === entered.trim();
  const wanted = Boolean(term) && (asked || term.length >= MIN_LENGTH);
  const key = keyOf(scope, term);
  const request = `${attempt}:${key}`;
  const [answer, setAnswer] = useState<{
    request: string;
    term: string;
    results: SearchResult[] | null;
  }>();
  // Read while drawing, so words searched before show without a flash.
  const [known, setKnown] = useState(() => remembered(key));
  const [lastKey, setLastKey] = useState(key);
  if (key !== lastKey) {
    setLastKey(key);
    setKnown(remembered(key));
  }
  // Enter, or only the scope changing, means there's no typing to wait for.
  const now = asked || answer?.term === term;

  useEffect(() => {
    if (!wanted || known) return;
    let current = true;
    const timer = setTimeout(
      async () => {
        const results = await searchTitles(term, scope).catch(() => null);
        if (results) {
          answers.set(key, { at: Date.now(), results });
        }
        // A slower, older search must not replace a newer one.
        if (current) setAnswer({ request, term, results });
      },
      now ? 0 : DELAY_MS,
    );
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [term, scope, key, request, wanted, now, known]);

  if (!term) return { status: "idle" };
  if (known) return { status: "done", results: known };
  if (!wanted) return { status: "short" };
  if (answer?.request !== request) return { status: "loading" };
  if (!answer.results) return { status: "error" };
  return { status: "done", results: answer.results };
}
