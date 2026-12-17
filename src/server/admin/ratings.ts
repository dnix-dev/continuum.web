// What people rated Continuum, as the admin sees it.
import { DEMO_DOMAIN } from "@/lib/demo";
import { db } from "@/server/db";
import { pageOf, type Paged } from "@/server/admin/paging";

export type AdminRating = {
  id: string;
  stars: number;
  message?: string;
  name: string;
  email: string;
  at: number;
};

export type RatingSummary = {
  count: number;
  /** Mean of the stars, or `null` with no ratings. */
  average: number | null;
  /** How many gave 1 star, 2, … 5. */
  perStar: number[];
};

// Demo visitors aren't people who chose to leave one.
const NOT_DEMO = { user: { NOT: { email: { endsWith: `@${DEMO_DOMAIN}` } } } };

export async function ratingSummary(): Promise<RatingSummary> {
  const groups = await db.appRating.groupBy({
    by: ["stars"],
    where: NOT_DEMO,
    _count: { _all: true },
  });
  const perStar = [1, 2, 3, 4, 5].map(
    (stars) => groups.find((row) => row.stars === stars)?._count._all ?? 0,
  );
  const count = perStar.reduce((sum, n) => sum + n, 0);
  const total = perStar.reduce((sum, n, index) => sum + n * (index + 1), 0);
  return { count, average: count ? total / count : null, perStar };
}

/** Newest change first. */
export async function adminRatings(page = 1): Promise<Paged<AdminRating>> {
  const { skip, take, ...paging } = pageOf(
    await db.appRating.count({ where: NOT_DEMO }),
    page,
  );
  const rows = await db.appRating.findMany({
    where: NOT_DEMO,
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
    skip,
    take,
    include: { user: { select: { name: true, email: true } } },
  });
  return {
    ...paging,
    items: rows.map((row) => ({
      id: row.id,
      stars: row.stars,
      message: row.message ?? undefined,
      name: row.user.name,
      email: row.user.email,
      at: row.updatedAt.getTime(),
    })),
  };
}
