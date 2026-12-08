import { cn } from "@/lib/cn";

/**
 * What is next in a row, in the accent colour; a plain tile with a clock when
 * the title is not started.
 */
export function ContinueTile({
  upNext,
  done,
}: {
  upNext?: string;
  done?: boolean;
}) {
  const next = Boolean(upNext);
  return (
    <div
      className={cn(
        "flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-[14px] pr-3.5 pl-2.5 min-[720px]:h-[52px] min-[720px]:w-[200px] min-[720px]:flex-none xl:w-[250px]",
        next
          ? "bg-(--cover-wash) ring-1 ring-(--accent-line) ring-inset"
          : "bg-hover",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-[30px] shrink-0 items-center justify-center rounded-[9px] bg-surface",
          next
            ? "text-accent-hover ring-1 ring-(--accent-line) ring-inset"
            : "text-muted",
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
        >
          {next ? (
            <path d="M5 12h14M13 6l6 6-6 6" />
          ) : (
            <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2" />
          )}
        </svg>
      </span>
      <span className="min-w-0">
        <span
          className={cn(
            "block text-[11px] leading-[13px] font-bold tracking-[0.05em] uppercase",
            next ? "text-accent-hover" : "text-muted",
          )}
        >
          {next ? "Up next" : "Status"}
        </span>
        <span className="block truncate text-[14px] leading-[19px] font-semibold">
          {upNext ?? (done ? "Done" : "Not started")}
        </span>
      </span>
    </div>
  );
}
