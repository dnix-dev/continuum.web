export const PAGE_SIZE = 10;

export type Paged<T> = {
  items: T[];
  total: number;
  page: number;
  pages: number;
};

/** The page to read: one past the end, as after a removal, gives the last. */
export function pageOf(total: number, wanted: number) {
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, Math.floor(wanted) || 1), pages);
  return {
    total,
    page,
    pages,
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  };
}
