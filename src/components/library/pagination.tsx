import { Button } from "@/components/ui/Button";
import { ChevronIcon } from "@/components/ui/icons";
import { Select } from "@/components/ui/Select";
import { PAGE_SIZES } from "@/lib/paginate";

/**
 * Under a long list: which titles are showing, how many to a page, and the way
 * to the page before and after.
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
      aria-label="Pages"
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <p className="text-[0.8125rem] text-secondary" aria-live="polite">
        {from}–{to} of {total}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-44">
          <Select
            prefix="Per page"
            aria-label={`${noun[0].toUpperCase()}${noun.slice(1)} per page`}
            value={String(size)}
            onValueChange={(next) => onSize(Number(next))}
            options={PAGE_SIZES.map((one) => ({
              value: String(one),
              label: String(one),
            }))}
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            aria-label="Previous page"
            disabled={page <= 1}
            onClick={() => onPage(page - 1)}
            className="size-10 min-h-0 px-0 [&_svg]:size-4 [&_svg]:rotate-180"
          >
            <ChevronIcon />
          </Button>
          <span className="min-w-20 text-center text-[0.8125rem] text-secondary">
            Page {page} of {pages}
          </span>
          <Button
            variant="secondary"
            aria-label="Next page"
            disabled={page >= pages}
            onClick={() => onPage(page + 1)}
            className="size-10 min-h-0 px-0 [&_svg]:size-4"
          >
            <ChevronIcon />
          </Button>
        </div>
      </div>
    </nav>
  );
}
