import type { AdminRating, RatingSummary } from "@/server/admin/ratings";
import { cn } from "@/lib/cn";
import { plural } from "./groupText";
import { LOCALE } from "@/lib/locale";

function Stars({ value }: { value: number }) {
  return (
    <span
      role="img"
      aria-label={`${value} out of 5 stars`}
      className="inline-flex gap-0.5 text-[15px] leading-none tracking-tight"
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          aria-hidden="true"
          className={star <= value ? "text-accent" : "text-(--accent-line)"}
        >
          ★
        </span>
      ))}
    </span>
  );
}

/** What people rated Continuum: the numbers, then each message. */
export function AdminRatings({
  summary,
  ratings,
}: {
  summary: RatingSummary;
  ratings: AdminRating[];
}) {
  if (!summary.count) {
    return (
      <p className="mt-8 text-center text-secondary">Nobody has rated yet.</p>
    );
  }
  const most = Math.max(...summary.perStar);
  return (
    <>
      <section
        aria-label="Summary"
        className="mt-[18px] flex flex-wrap items-center gap-x-8 gap-y-4 rounded-[20px] border border-border bg-surface px-5 py-[18px]"
      >
        <div>
          <p className="text-[34px] leading-10 font-bold text-primary tabular-nums">
            {summary.average?.toFixed(1)}
            <span className="text-[16px] font-semibold text-muted"> / 5</span>
          </p>
          <p className="text-[13px] text-muted">
            {plural(summary.count, "rating")}
          </p>
        </div>
        <ul className="flex min-w-[220px] flex-1 flex-col gap-1.5">
          {[5, 4, 3, 2, 1].map((star) => {
            const n = summary.perStar[star - 1];
            return (
              <li key={star} className="flex items-center gap-2.5 text-[13px]">
                <span className="w-8 shrink-0 text-secondary tabular-nums">
                  {star} ★
                </span>
                <span
                  aria-hidden="true"
                  className="h-2 flex-1 overflow-hidden rounded-full bg-(--accent-line)"
                >
                  <span
                    className="block h-full rounded-full bg-accent"
                    style={{ width: most ? `${(n / most) * 100}%` : 0 }}
                  />
                </span>
                <span className="w-7 shrink-0 text-right text-muted tabular-nums">
                  {n}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
      <ul className="mt-3 flex flex-col gap-3">
        {ratings.map((rating) => (
          <li
            key={rating.id}
            className="rounded-[20px] border border-border bg-surface px-5 py-4"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Stars value={rating.stars} />
              <p className="min-w-0 truncate text-[14px] font-semibold text-primary">
                {rating.name}
              </p>
              <p className="min-w-0 truncate text-[13px] text-muted">
                {rating.email}
              </p>
              <time
                dateTime={new Date(rating.at).toISOString()}
                className="ml-auto text-[13px] text-muted tabular-nums"
              >
                {new Date(rating.at).toLocaleDateString(LOCALE, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </time>
            </div>
            <p
              className={cn(
                "mt-2 text-[14.5px] leading-[1.55] whitespace-pre-wrap",
                rating.message ? "text-secondary" : "text-muted italic",
              )}
            >
              {rating.message ?? "No message"}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
