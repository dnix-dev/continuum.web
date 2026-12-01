import { useState, type FormEvent } from "react";
import { searchPosters } from "@/app/app/posterActions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { PosterOption, PosterSource } from "@/lib/posters";

/** Online covers to pick from. Nothing is asked until Search is pressed. */
export function PosterSearch({
  itemId,
  title,
  source,
  busy,
  onChoose,
}: {
  itemId: string;
  title: string;
  source: PosterSource;
  busy: boolean;
  onChoose: (url: string) => void;
}) {
  const [query, setQuery] = useState(title);
  const [loading, setLoading] = useState(false);
  // `undefined` before searching, `null` if the search failed.
  const [options, setOptions] = useState<PosterOption[] | "limited" | null>();

  const search = async (event: FormEvent) => {
    event.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setOptions(await searchPosters(itemId, query).catch(() => null));
    setLoading(false);
  };

  return (
    <section aria-labelledby="find-poster" className="flex flex-col gap-2">
      <h3 id="find-poster" className="font-semibold">
        Find online
      </h3>
      <form onSubmit={search} className="flex gap-2">
        <Input
          type="search"
          aria-label="Search for a poster"
          maxLength={100}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Button type="submit" variant="secondary" disabled={loading}>
          {loading ? "Searching…" : "Search"}
        </Button>
      </form>
      <p className="text-caption text-secondary">Pictures from {source}.</p>
      {options === null && (
        <p role="alert">Search didn&apos;t work. Try again.</p>
      )}
      {options === "limited" && (
        <p role="alert">Too many searches. Wait a minute, then try again.</p>
      )}
      {options?.length === 0 && <p role="status">No pictures found.</p>}
      {Array.isArray(options) && options.length > 0 && (
        <ul
          aria-label="Posters found"
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4"
        >
          {options.map((option) => (
            <li key={option.url}>
              <button
                type="button"
                disabled={busy}
                aria-label={`Use poster: ${option.label}`}
                onClick={() => onChoose(option.url)}
                className="block w-full rounded-md disabled:opacity-50"
              >
                {/* Small sizes from the source; no resizing of our own. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={option.url}
                  alt=""
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="aspect-2/3 w-full rounded-md bg-selected object-cover"
                />
              </button>
              <p className="mt-1 line-clamp-2 text-caption text-secondary">
                {option.label}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
