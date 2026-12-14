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
  button,
}: {
  sourceId?: string;
  className?: string;
  /** A soft button reading "View on TMDB", not an underlined link. */
  button?: boolean;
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
        button &&
          "min-h-10 rounded-md bg-hover px-4 text-sm font-semibold text-secondary no-underline transition-colors duration-(--dur-fast) ease-(--ease) outline-none hover:bg-selected hover:text-primary focus-visible:shadow-(--shadow-add-focus) max-sm:min-h-12 max-sm:justify-center [&_svg]:size-4 [&_svg]:text-secondary",
        className,
      )}
    >
      <ExternalIcon />
      {button ? `View on ${target.name}` : target.name}
    </a>
  );
}
