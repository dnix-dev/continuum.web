import { cn } from "@/lib/cn";
import { Marquee } from "@/components/ui/Marquee";

/**
 * What is next in a row, in the accent colour; a plain tile with a clock when
 * the title is not started.
 */
export function ContinueTile({
  upNext,
  done,
  small = false,
  title,
}: {
  upNext?: string;
  done?: boolean;
  /** Under a poster: tighter, and without the icon on a phone. */
  small?: boolean;
  /** A hint on hover, such as what was watched last. */
  title?: string;
}) {
  const next = Boolean(upNext);
  return (
    <div
      title={title}
      className={cn(
        "flex min-w-0 flex-1 items-center",
        small
          ? "h-11 gap-2 rounded-[13px] px-2.5 min-[720px]:pl-2"
          : "h-12 gap-2.5 rounded-[14px] pr-3.5 pl-2.5 min-[720px]:h-[52px] min-[720px]:w-[156px] min-[720px]:flex-none lg:w-[200px] xl:w-[250px]",
        next
          ? "bg-(--cover-wash) ring-1 ring-(--accent-line) ring-inset"
          : "bg-hover",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "shrink-0 items-center justify-center bg-surface",
          small
            ? "hidden size-[26px] rounded-[8px] min-[720px]:flex"
            : "flex size-[30px] rounded-[9px]",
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
          className={small ? "size-3.5" : "size-4"}
        >
          {next ? (
            <path d="M5 12h14M13 6l6 6-6 6" />
          ) : done ? (
            <path d="m5 13 4 4L19 7" />
          ) : (
            <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2" />
          )}
        </svg>
      </span>
      <span className="min-w-0">
        <span
          className={cn(
            "block font-bold tracking-[0.05em] uppercase",
            small ? "text-[10.5px] leading-3" : "text-[11px] leading-[13px]",
            next ? "text-accent-hover" : "text-muted",
          )}
        >
          {next ? "Up next" : "Status"}
        </span>
        <span
          className={cn(
            "block min-w-0 font-semibold",
            small
              ? "text-[13px] leading-[17px] min-[720px]:text-[13.5px]"
              : "text-[14px] leading-[19px]",
          )}
        >
          <Marquee>{upNext ?? (done ? "Done" : "Not started")}</Marquee>
        </span>
      </span>
    </div>
  );
}
