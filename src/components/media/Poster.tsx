import { cn } from "@/lib/cn";

const POSTER_COUNT = 5;

/** Placeholder artwork: a gradient picked from the id, plus the initial. */
export function Poster({
  id,
  title,
  className,
}: {
  id: string;
  title: string;
  className?: string;
}) {
  const sum = [...id].reduce((total, char) => total + char.charCodeAt(0), 0);
  const initial = title.replace(/^The /, "").charAt(0);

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
