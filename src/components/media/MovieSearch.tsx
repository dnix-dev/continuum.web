import { useState, type FormEvent } from "react";
import { fetchRuntime, searchMovies } from "@/app/app/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { isShortRuntime } from "@/lib/shortFilm";
import type { FilmDetails, SearchResult } from "@/types/media";
import { ResultCard, ResultRow } from "@/components/search/ResultCard";
import { useRuntimes } from "@/components/search/useRuntimes";
import { CARD_COLUMNS } from "@/components/ui/cardColumns";
import { LayoutToggle } from "@/components/views/LayoutToggle";
import { useLayoutChoice } from "@/components/views/useLibraryLayout";
import { cn } from "@/lib/cn";
import { filmLabel } from "@/lib/filmLabel";

/** Films to add to a list. Nothing is asked until Search is pressed. */
export function MovieSearch({
  isListed,
  onAdd,
}: {
  isListed: (title: string) => boolean;
  onAdd: (title: string, year?: string, film?: FilmDetails) => void;
}) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  // `undefined` before searching, `null` if the search failed.
  const [results, setResults] = useState<SearchResult[] | "limited" | null>();

  // The one being added; others wait, so nothing is added twice.
  const [adding, setAdding] = useState<string>();
  const [layout] = useLayoutChoice("collection");
  const runtimes = useRuntimes(Array.isArray(results) ? results : []);
  const Result = layout === "grid" ? ResultCard : ResultRow;

  const add = async ({ id, title, year }: SearchResult) => {
    setAdding(id);
    const runtime =
      runtimes[id] ?? (await fetchRuntime(id).catch(() => undefined));
    // The id reads like "tmdb:movie:123".
    const tmdbId = Number(id.split(":")[2]) || undefined;
    onAdd(title, year?.toString(), {
      isShort: isShortRuntime(runtime),
      runtime,
      tmdbId,
    });
    setAdding(undefined);
  };

  const search = async (event: FormEvent) => {
    event.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setResults(await searchMovies(query).catch(() => null));
    setLoading(false);
  };

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={search} className="flex gap-2">
        <Input
          type="search"
          aria-label="Search for a movie"
          placeholder="Search movies and shorts"
          maxLength={100}
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Button type="submit" variant="secondary" disabled={loading}>
          {loading ? "Searching…" : "Search"}
        </Button>
      </form>
      {results === null && (
        <p role="alert">Search didn&apos;t work. You can still type it in.</p>
      )}
      {results === "limited" && (
        <p role="alert">Too many searches. Wait a minute, then try again.</p>
      )}
      {results?.length === 0 && <p role="status">No movies found.</p>}
      {Array.isArray(results) && results.length > 0 && (
        <>
          <div className="flex justify-end">
            <LayoutToggle name="collection" />
          </div>
          {/* The same cards and rows as the Add page and the collection check. */}
          <ul
            aria-label="Movies found"
            className={
              layout === "grid"
                ? cn(
                    CARD_COLUMNS,
                    "max-h-112 gap-4 overflow-y-auto overscroll-contain",
                  )
                : "flex max-h-112 flex-col gap-2 overflow-y-auto overscroll-contain"
            }
          >
            {results.map((result) => (
              <li key={result.id} className="@container">
                <Result
                  result={result}
                  label={filmLabel(runtimes[result.id])}
                  runtime={runtimes[result.id]}
                  added={isListed(result.title)}
                  adding={adding === result.id}
                  busy={adding !== undefined}
                  addLabel="Add to collection"
                  onAdd={() => void add(result)}
                />
              </li>
            ))}
          </ul>
        </>
      )}
      {Array.isArray(results) && results.length > 0 && (
        <p className="text-caption text-secondary">Results from TMDB.</p>
      )}
    </div>
  );
}
