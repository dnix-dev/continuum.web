import { useState, type FormEvent } from "react";
import { searchPosters } from "@/app/app/posterActions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/cn";
import type { PosterOption, PosterSource } from "@/lib/posters";

/** Online covers to pick from. Nothing is asked until Search is pressed. */
export function PosterSearch({
  itemId,
  title,
  source,
  busy,
  current,
  onChoose,
}: {
  itemId: string;
  title: string;
  source: PosterSource;
  busy: boolean;
  /** The picture the title has now, so a result that is the same shows as in use. */
  current?: string;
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
          {options.map((option) => {
            const inUse = option.url === current;
            return (
              <li key={option.url}>
                <button
                  type="button"
                  disabled={busy || inUse}
                  aria-label={
                    inUse
                      ? `Poster in use: ${option.label}`
                      : `Use poster: ${option.label}`
                  }
                  onClick={() => onChoose(option.url)}
                  className="relative block w-full rounded-md disabled:cursor-default"
                >
                  {/* Small sizes from the source; no resizing of our own. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={option.url}
                    alt=""
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className={cn(
                      "aspect-2/3 w-full rounded-md bg-selected object-cover",
                      // Greyed out: it is already the poster, nothing to pick.
                      inUse && "opacity-50 grayscale",
                      busy && !inUse && "opacity-50",
                    )}
                  />
                  {inUse && (
                    <span className="absolute inset-x-0 bottom-2 mx-auto w-fit rounded-full bg-raised px-3 py-1 text-caption font-semibold text-primary shadow-sm">
                      In use
                    </span>
                  )}
                </button>
                <p className="mt-1 line-clamp-2 text-caption text-secondary">
                  {option.label}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
