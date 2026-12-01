import { cn } from "@/lib/cn";

const POSTER_COUNT = 5;

/** Placeholder artwork: a gradient picked from the id, plus the initial. */
export function Poster({
  id,
  title,
  src,
  className,
}: {
  id: string;
  title: string;
  /** Artwork from the source, when there is any. */
  src?: string;
  className?: string;
}) {
  const sum = [...id].reduce((total, char) => total + char.charCodeAt(0), 0);
  const initial = title.replace(/^The /, "").charAt(0);

  if (src) {
    return (
      // Sources serve small sizes already; no resizing of our own is wanted.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        className={cn(
          "aspect-2/3 w-8 shrink-0 rounded-sm bg-selected object-cover",
          className,
        )}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      style={{ background: `var(--poster-${(sum % POSTER_COUNT) + 1})` }}
      className={cn(
        "inline-flex aspect-2/3 w-8 shrink-0 items-center justify-center rounded-sm text-body font-semibold text-(--on-poster)",
        className,
      )}
    >
      {initial}
    </span>
  );
}
