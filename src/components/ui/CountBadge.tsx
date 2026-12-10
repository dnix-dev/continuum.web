/** The number of picked titles, in a white circle like the other counts. */
export function CountBadge({ count }: { count: number }) {
  return (
    <span className="ml-2 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-surface px-2 text-xs font-bold text-primary">
      {count}
    </span>
  );
}
