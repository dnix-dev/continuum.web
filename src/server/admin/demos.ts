// How many demos were started, for the admin.
import { db } from "@/server/db";
import { utcDay } from "@/server/utcDay";

export type DemoSummary = {
  today: number;
  /** Today and the six days before. */
  week: number;
  total: number;
  /** The first day counted, or `null` with none yet. */
  since: number | null;
};

export async function demoSummary(now = Date.now()): Promise<DemoSummary> {
  const sum = async (from?: Date) => {
    const { _sum } = await db.demoCount.aggregate({
      where: from && { day: { gte: from } },
      _sum: { count: true },
    });
    return _sum.count ?? 0;
  };
  const [today, week, total, first] = await Promise.all([
    sum(utcDay(now)),
    sum(utcDay(now, 6)),
    sum(),
    db.demoCount.findFirst({ orderBy: { day: "asc" } }),
  ]);
  return { today, week, total, since: first?.day.getTime() ?? null };
}
