import { cn } from "@/lib/cn";

/** Where a title's data came from, if it has a page to go to. */
export function sourceTarget(sourceId?: string) {
  const [source, kind, id] = sourceId?.split(":") ?? [];
  return source === "tmdb"
    ? { name: "TMDB", href: `https://www.themoviedb.org/${kind}/${id}` }
    : source === "tvmaze"
      ? { name: "TVmaze", href: `https://www.tvmaze.com/shows/${id}` }
      : source === "mangaupdates"
        ? {
            name: "MangaUpdates",
            // Their page addresses are the id in base 36.
            href: `https://www.mangaupdates.com/series/${Number(id).toString(36)}`,
          }
        : null;
}

/** Links a title back to where its data came from. */
export function SourceLink({
  sourceId,
  className,
}: {
  sourceId?: string;
  className?: string;
}) {
  const target = sourceTarget(sourceId);
  if (!target) return null;

  return (
    <a
      href={target.href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex min-h-11 items-center text-caption text-secondary underline underline-offset-2 hover:text-primary",
        className,
      )}
    >
      Data from {target.name}
    </a>
  );
}
