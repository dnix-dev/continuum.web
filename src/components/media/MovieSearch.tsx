import { useState, type FormEvent } from "react";
import { fetchRuntime, searchMovies } from "@/app/app/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { isShortRuntime } from "@/lib/shortFilm";
import type { FilmDetails, SearchResult } from "@/types/media";
import { Poster } from "./Poster";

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

  const add = async ({ id, title, year }: SearchResult) => {
    setAdding(id);
    const runtime = await fetchRuntime(id).catch(() => undefined);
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
        // Cards like the dashboard's: the poster, then the words and button.
        <ul
          aria-label="Movies found"
          className="grid max-h-112 gap-3 overflow-y-auto overscroll-contain sm:grid-cols-2"
        >
          {results.map((result) => {
            const listed = isListed(result.title);
            return (
              <li
                key={result.id}
                className="flex gap-3 rounded-lg bg-surface p-3 shadow-sm"
              >
                <Poster
                  id={result.id}
                  title={result.title}
                  src={result.posterUrl}
                  className="w-24 self-start rounded-md"
                />
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                  <div>
                    <p className="line-clamp-3 font-semibold break-words">
                      {result.title}
                    </p>
                    <p className="text-caption text-secondary">
                      {result.year ?? "No date"}
                    </p>
                  </div>
                  <Button
                    variant={listed ? "secondary" : "primary"}
                    className="self-end"
                    disabled={listed || adding !== undefined}
                    aria-label={`${listed ? "Listed" : "Add"}: ${result.title}`}
                    onClick={() => void add(result)}
                  >
                    {listed
                      ? "Listed"
                      : adding === result.id
                        ? "Adding…"
                        : "Add"}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {Array.isArray(results) && results.length > 0 && (
        <p className="text-caption text-secondary">Results from TMDB.</p>
      )}
    </div>
  );
}
