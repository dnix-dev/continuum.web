/** Links a title back to where its data came from. */
export function SourceLink({ sourceId }: { sourceId?: string }) {
  const [source, kind, id] = sourceId?.split(":") ?? [];
  const target =
    source === "tmdb"
      ? { name: "TMDB", href: `https://www.themoviedb.org/${kind}/${id}` }
      : source === "tvmaze"
        ? { name: "TVmaze", href: `https://www.tvmaze.com/shows/${id}` }
        : null;
  if (!target) return null;

  return (
    <a
      href={target.href}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-1 inline-flex min-h-11 items-center text-caption text-secondary underline underline-offset-2 hover:text-primary"
    >
      Data from {target.name}
    </a>
  );
}
