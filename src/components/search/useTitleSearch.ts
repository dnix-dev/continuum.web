import { useEffect, useState } from "react";
import { searchTitles } from "@/app/app/actions";
import type { SearchAnswer, SearchNote } from "@/lib/searchAnswer";
import type { SearchScope } from "@/lib/searchScope";
import type { SearchResult } from "@/types/media";

// Waits for a pause in typing before asking the sources.
const DELAY_MS = 1000;
// Fewer letters than this are searched only on Enter.
export const MIN_LENGTH = 3;
const KEEP_MS = 10 * 60_000;

// Answers kept while the page is open, so going back to words costs nothing.
const answers = new Map<
  string,
  { at: number; results: SearchResult[]; note?: SearchNote }
>();

const keyOf = (scope: SearchScope, term: string, exact: boolean) =>
  `${scope}:${exact ? "exact:" : ""}${term.toLowerCase()}`;

function remembered(key: string) {
  const hit = answers.get(key);
  return hit && Date.now() - hit.at < KEEP_MS ? hit : undefined;
}

export type SearchState =
  | { status: "idle" }
  /** Too short to search by itself. */
  | { status: "short" }
  | { status: "loading" }
  | { status: "error" }
  /** Searched too often this minute. */
  | { status: "limited" }
  | {
      status: "done";
      results: SearchResult[];
      readingMissing?: boolean;
      note?: SearchNote;
    };

export function useTitleSearch(
  query: string,
  attempt: number,
  /** The words Enter was last pressed on; searched at once. */
  entered: string,
  scope: SearchScope,
  /** Off while another tab is showing: no source is asked. */
  enabled = true,
  /** Only titles named exactly as typed, none of the usual forgiving. */
  exact = false,
): SearchState {
  const term = query.trim();
  const asked = term === entered.trim();
  const wanted =
    enabled && Boolean(term) && (asked || term.length >= MIN_LENGTH);
  const key = keyOf(scope, term, exact);
  const request = `${attempt}:${key}`;
  const [answer, setAnswer] = useState<{
    request: string;
    term: string;
    reply: SearchAnswer | null;
  }>();
  // Read while drawing, so words searched before show without a flash.
  const [known, setKnown] = useState(() => remembered(key));
  const [lastKey, setLastKey] = useState(key);
  if (key !== lastKey) {
    setLastKey(key);
    setKnown(remembered(key));
  }
  // Already answered; asking again is only for new words or "Try again".
  const answered = answer?.request === request;
  // Enter, or only the scope changing, means there's no typing to wait for.
  const now = asked || answer?.term === term;

  useEffect(() => {
    if (!wanted || known || answered) return;
    let current = true;
    const timer = setTimeout(
      async () => {
        const reply = await searchTitles(term, scope, exact).catch(() => null);
        // Only a whole answer is worth keeping.
        if (reply?.status === "ok" && !reply.readingMissing) {
          const { results, note } = reply;
          answers.set(key, { at: Date.now(), results, note });
        }
        // A slower, older search must not replace a newer one.
        if (current) setAnswer({ request, term, reply });
      },
      now ? 0 : DELAY_MS,
    );
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [term, scope, exact, key, request, wanted, now, known, answered]);

  if (!term) return { status: "idle" };
  if (known) {
    return { status: "done", results: known.results, note: known.note };
  }
  if (!wanted) return { status: "short" };
  if (answer?.request !== request) return { status: "loading" };
  const { reply } = answer;
  if (!reply) return { status: "error" };
  if (reply.status === "limited") return { status: "limited" };
  return {
    status: "done",
    results: reply.results,
    readingMissing: reply.readingMissing,
    note: reply.note,
  };
}
