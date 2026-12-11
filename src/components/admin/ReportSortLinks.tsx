import Link from "next/link";
import { ClockIcon, HistoryIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { ReportSort } from "@/server/admin/groups";

const CHOICES = [
  { value: "latest", label: "Latest", Icon: ClockIcon },
  { value: "oldest", label: "Oldest", Icon: HistoryIcon },
] as const;

/** Which reports come first. Part of the address, as the search is. */
export function ReportSortLinks({
  sort,
  query,
}: {
  sort: ReportSort;
  query: string;
}) {
  return (
    <nav
      aria-label="Sort by report date"
      className="flex shrink-0 gap-0.5 rounded-md bg-selected p-1"
    >
      {CHOICES.map((choice) => {
        const params = new URLSearchParams({ tab: "reports" });
        if (query) params.set("q", query);
        if (choice.value === "oldest") params.set("sort", "oldest");
        return (
          <Link
            key={choice.value}
            href={`/admin?${params}`}
            aria-current={choice.value === sort ? "true" : undefined}
            className={cn(
              "flex h-9 items-center gap-1.5 rounded-sm px-3 text-[13px] font-semibold focus-visible:-outline-offset-2 [&_svg]:size-4",
              choice.value === sort
                ? "bg-raised text-primary shadow-(--shadow-tab)"
                : "text-secondary hover:bg-hover",
            )}
          >
            <choice.Icon />
            {choice.label}
          </Link>
        );
      })}
    </nav>
  );
}
