import Link from "next/link";
import {
  FlagIcon,
  InfoIcon,
  LayersIcon,
  MailXIcon,
  PlayIcon,
  StarIcon,
  UsersIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { plural } from "./groupText";

export const TABS = [
  { value: "reports", label: "Reports", Icon: FlagIcon },
  { value: "groups", label: "Shared groups", Icon: LayersIcon },
  { value: "users", label: "Users", Icon: UsersIcon },
  { value: "emails", label: "Blocked emails", Icon: MailXIcon },
  { value: "ratings", label: "Ratings", Icon: StarIcon },
  { value: "demos", label: "Demos", Icon: PlayIcon },
  { value: "tours", label: "Tours", Icon: InfoIcon },
] as const;

export type AdminTab = (typeof TABS)[number]["value"];

export function AdminTabs({
  current,
  reports,
}: {
  current: AdminTab;
  /** Groups with open reports. */
  reports: number;
}) {
  return (
    <nav
      aria-label="Admin sections"
      className="flex w-fit max-w-full [scrollbar-width:none] gap-0.5 overflow-x-auto rounded-[14px] bg-selected p-1"
    >
      {TABS.map((tab) => (
        <Link
          key={tab.value}
          href={`/admin?tab=${tab.value}`}
          aria-current={tab.value === current ? "page" : undefined}
          className={cn(
            "flex h-9 shrink-0 items-center gap-2 rounded-[11px] px-3.5 text-[14px] font-semibold whitespace-nowrap focus-visible:-outline-offset-2 [&_svg]:size-4",
            tab.value === current
              ? "bg-raised text-primary shadow-(--shadow-tab)"
              : "text-secondary hover:bg-hover",
          )}
        >
          <tab.Icon />
          {/* On a phone only the open tab has room for its words. */}
          <span className={cn(tab.value !== current && "max-sm:sr-only")}>
            {tab.label}
          </span>
          {tab.value === "reports" && reports > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1.5 text-[11.5px] font-bold text-on-danger">
              <span aria-hidden="true">{reports}</span>
              <span className="sr-only">
                {plural(reports, "group")} with open reports
              </span>
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
