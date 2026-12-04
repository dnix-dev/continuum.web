import { cn } from "@/lib/cn";
import { ExternalIcon } from "@/components/ui/icons";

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
      aria-label={`Data from ${target.name}`}
      title={`Data from ${target.name}`}
      className={cn(
        "inline-flex min-h-11 items-center gap-1.5 text-caption text-secondary underline underline-offset-2 hover:text-primary [&_svg]:size-3.5 [&_svg]:shrink-0",
        className,
      )}
    >
      <ExternalIcon />
      {target.name}
    </a>
  );
}
