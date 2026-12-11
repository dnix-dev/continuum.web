import Link from "next/link";
import type { AdminTab } from "./AdminTabs";

const LINK =
  "inline-flex min-h-11 items-center rounded-md bg-hover px-4 text-body font-medium text-primary hover:bg-selected";
const OFF =
  "inline-flex min-h-11 items-center rounded-md bg-hover px-4 text-body font-medium text-primary opacity-50";

/** Previous and next. The page is part of the address, as the search is. */
export function Pagination({
  tab,
  query,
  page,
  pages,
  sort,
}: {
  tab: AdminTab;
  query: string;
  page: number;
  pages: number;
  sort?: string;
}) {
  if (pages < 2) return null;
  const href = (to: number) => {
    const params = new URLSearchParams({ tab, page: String(to) });
    if (query) params.set("q", query);
    if (sort) params.set("sort", sort);
    return `/admin?${params}`;
  };
  return (
    <nav
      aria-label="Pages"
      className="mt-6 flex items-center justify-center gap-3"
    >
      {page > 1 ? (
        <Link href={href(page - 1)} className={LINK}>
          Previous
        </Link>
      ) : (
        <span aria-hidden="true" className={OFF}>
          Previous
        </span>
      )}
      <span className="text-[13px] text-muted tabular-nums">
        Page {page} of {pages}
      </span>
      {page < pages ? (
        <Link href={href(page + 1)} className={LINK}>
          Next
        </Link>
      ) : (
        <span aria-hidden="true" className={OFF}>
          Next
        </span>
      )}
    </nav>
  );
}
