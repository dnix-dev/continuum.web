import type { DemoSummary } from "@/server/admin/demos";
import { LOCALE } from "@/lib/locale";

/** How many times "Try the demo" gave someone a demo. */
export function AdminDemos({ summary }: { summary: DemoSummary }) {
  const numbers = [
    { label: "Today", value: summary.today },
    { label: "Last 7 days", value: summary.week },
    { label: "All time", value: summary.total },
  ];
  return (
    <section aria-label="Demos started" className="mt-[18px]">
      <dl className="grid grid-cols-3 gap-3">
        {numbers.map(({ label, value }) => (
          <div
            key={label}
            className="flex flex-col-reverse justify-end rounded-[20px] border border-border bg-surface px-3.5 py-4 min-[640px]:px-5"
          >
            <dt className="text-[13px] text-muted">{label}</dt>
            <dd className="text-[34px] leading-10 font-bold text-primary tabular-nums">
              {value.toLocaleString(LOCALE)}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-[13px] text-muted">
        {summary.since === null
          ? "No demos counted yet."
          : `Counted since ${new Date(summary.since).toLocaleDateString(
              LOCALE,
              {
                year: "numeric",
                month: "short",
                day: "numeric",
                timeZone: "UTC",
              },
            )}. Days are UTC. Someone who tries twice counts twice.`}
      </p>
    </section>
  );
}
