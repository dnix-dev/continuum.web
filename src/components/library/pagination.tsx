import { cn } from "@/lib/cn";
import { ChevronIcon } from "@/components/ui/icons";
import { PageSizeControl } from "./PageSizeControl";

type Slot = number | "gap";

/**
 * The pages to show: the first and last, the current one and its neighbours,
 * and a gap where pages are left out. A single page left out is shown rather
 * than gapped. Never more than seven slots, so the bar keeps its width.
 */
export function pageItems(page: number, pages: number): Slot[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, index) => index + 1);
  const shown = [...new Set([1, pages, page - 1, page, page + 1])]
    .filter((n) => n >= 1 && n <= pages)
    .sort((a, b) => a - b);
  const items: Slot[] = [];
  shown.forEach((n, index) => {
    const before = shown[index - 1];
    if (before !== undefined) {
      if (n - before === 2) items.push(before + 1);
      else if (n - before > 2) items.push("gap");
    }
    items.push(n);
  });
  return items;
}

const NAV =
  "flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-hover text-primary transition-colors duration-(--dur-fast) ease-(--ease) outline-none hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] disabled:cursor-default disabled:opacity-40 disabled:hover:bg-hover motion-reduce:transition-none min-[720px]:size-10 [&_svg]:size-4";

const NUMBER =
  "flex h-11 min-w-11 items-center justify-center rounded-[12px] px-2 text-[14px] font-semibold tabular-nums outline-none transition-colors duration-(--dur-fast) ease-(--ease) focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none max-[719px]:hidden min-[720px]:h-10 min-[720px]:min-w-10";

/**
 * Under a long list: what is showing, the pages to move between, and how many
 * to a page. Wide, the three sit on one line; on a phone the pages become a
 * "Page X of Y" line between the arrows, with the size menu below.
 */
export function Pagination({
  page,
  pages,
  from,
  to,
  total,
  size,
  onPage,
  onSize,
  noun = "titles",
}: {
  page: number;
  pages: number;
  from: number;
  to: number;
  total: number;
  size: number;
  onPage: (page: number) => void;
  onSize: (size: number) => void;
  /** What is listed, for the menu's name. */
  noun?: string;
}) {
  return (
    <nav
      aria-label="Pagination"
      className="mt-4 grid grid-cols-[44px_minmax(0,1fr)_44px] items-center gap-x-3 gap-y-3 min-[720px]:flex min-[720px]:h-14 min-[720px]:gap-4"
    >
      <p
        aria-live="polite"
        className="text-center text-[13.5px] text-muted max-[719px]:col-start-2 max-[719px]:row-start-1 min-[720px]:min-w-[150px] min-[720px]:text-left"
      >
        <span className="block text-[14px] font-semibold text-primary min-[720px]:hidden">
          Page {page} of {pages}
        </span>
        Showing{" "}
        <b className="font-semibold text-primary">
          {from}–{to}
        </b>{" "}
        of <b className="font-semibold text-primary">{total}</b>
      </p>
      <div className="contents min-[720px]:flex min-[720px]:flex-1 min-[720px]:items-center min-[720px]:justify-center min-[720px]:gap-1.5">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          className={cn(
            NAV,
            "max-[719px]:col-start-1 max-[719px]:row-start-1 [&_svg]:rotate-180",
          )}
        >
          <ChevronIcon />
        </button>
        {pageItems(page, pages).map((slot, index) =>
          slot === "gap" ? (
            <span
              key={`gap-${index}`}
              aria-hidden="true"
              className="w-7 text-center text-muted max-[719px]:hidden"
            >
              …
            </span>
          ) : (
            <button
              key={slot}
              type="button"
              aria-label={`Page ${slot}`}
              aria-current={slot === page ? "page" : undefined}
              onClick={() => onPage(slot)}
              className={cn(
                NUMBER,
                slot === page
                  ? "bg-accent text-on-accent"
                  : "bg-hover text-primary hover:bg-selected",
              )}
            >
              {slot}
            </button>
          ),
        )}
        <button
          type="button"
          aria-label="Next page"
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
          className={cn(NAV, "max-[719px]:col-start-3 max-[719px]:row-start-1")}
        >
          <ChevronIcon />
        </button>
      </div>
      <div className="max-[719px]:col-span-3 max-[719px]:row-start-2 min-[720px]:flex min-[720px]:min-w-[150px] min-[720px]:justify-end">
        <PageSizeControl
          value={size}
          onChange={onSize}
          label={`${noun[0].toUpperCase()}${noun.slice(1)} per page`}
        />
      </div>
    </nav>
  );
}
