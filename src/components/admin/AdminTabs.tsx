import Link from "next/link";
import { cn } from "@/lib/cn";

export const TABS = [
  { value: "reports", label: "Reports" },
  { value: "groups", label: "Shared groups" },
  { value: "users", label: "Users" },
  { value: "emails", label: "Blocked emails" },
] as const;

export type AdminTab = (typeof TABS)[number]["value"];

export function AdminTabs({ current }: { current: AdminTab }) {
  return (
    <nav aria-label="Admin sections" className="mt-4 flex flex-wrap gap-1">
      {TABS.map((tab) => (
        <Link
          key={tab.value}
          href={`/admin?tab=${tab.value}`}
          aria-current={tab.value === current ? "page" : undefined}
          className={cn(
            "flex min-h-11 items-center rounded-md px-3 text-body font-medium sm:px-4",
            tab.value === current
              ? "bg-accent-soft text-primary"
              : "text-secondary hover:bg-hover",
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
