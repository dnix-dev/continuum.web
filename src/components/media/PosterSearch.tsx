import { useState, type FormEvent } from "react";
import { searchPosters } from "@/app/app/posterActions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import type { PosterOption } from "@/lib/posters";

/** Online covers to pick from. Nothing is asked until Search is pressed. */
export function PosterSearch({
  itemId,
  title,
  busy,
  current,
  onChoose,
}: {
  itemId: string;
  title: string;
  busy: boolean;
  /** The picture the title has now, so a result that is the same shows as in use. */
  current?: string;
  onChoose: (url: string) => void;
}) {
  const [query, setQuery] = useState(title);
  const [loading, setLoading] = useState(false);
  // `undefined` before searching, `null` if the search failed.
  const [options, setOptions] = useState<PosterOption[] | "limited" | null>();

  const run = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setOptions(await searchPosters(itemId, query).catch(() => null));
    setLoading(false);
  };
  const search = (event: FormEvent) => {
    event.preventDefault();
    void run();
  };

  return (
    <section aria-label="Find online" className="flex flex-col gap-3.5">
      <form onSubmit={search} className="flex gap-2.5">
        <Input
          type="search"
          aria-label="Search for a poster"
          maxLength={100}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Button
          type="submit"
          variant="soft"
          className="min-h-10 px-3.5 font-semibold sm:px-[18px]"
          disabled={loading}
        >
          {loading ? "Searching…" : "Search"}
        </Button>
      </form>
      {loading && (
        <div
          aria-hidden="true"
          className="grid grid-cols-3 gap-3 sm:grid-cols-4"
        >
          {[1, 2, 3, 4].map((tile) => (
            <Skeleton key={tile} className="aspect-2/3 rounded-md" />
          ))}
        </div>
      )}
      {options === null && (
        <p role="alert" className="flex items-center gap-2 text-xs text-danger">
          Search didn&apos;t work.
          <Button
            variant="soft"
            className="min-h-8 bg-transparent px-2.5 text-xs font-semibold hover:bg-hover"
            onClick={() => void run()}
          >
            Retry
          </Button>
        </p>
      )}
      {options === "limited" && (
        <p role="alert" className="text-xs text-danger">
          Too many searches. Wait a minute, then try again.
        </p>
      )}
      {options?.length === 0 && (
        <p role="status">No pictures found. Try a different title.</p>
      )}
      {Array.isArray(options) && options.length > 0 && (
        <ul
          aria-label="Posters found"
          className="grid grid-cols-3 gap-3 sm:grid-cols-4"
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
                  className={cn(
                    "relative block w-full rounded-md outline-offset-2 outline-transparent transition-[outline-color] duration-(--dur-fast) hover:outline-2 hover:outline-accent/30 focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-default motion-reduce:transition-none",
                    inUse &&
                      "outline-[2.5px] outline-accent hover:outline-accent",
                  )}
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
