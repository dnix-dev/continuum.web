import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/cn";
import type { AdminTab } from "./AdminTabs";

/** A plain form: the search is part of the address. */
export function AdminSearch({
  tab,
  query,
  label,
  sort,
  quiet = false,
}: {
  tab: AdminTab;
  query: string;
  label: string;
  /** Kept through a search. */
  sort?: string;
  /** A grey button, where the page's main one is something else. */
  quiet?: boolean;
}) {
  return (
    <form
      action="/admin"
      className="mt-[18px] flex flex-col gap-2.5 sm:flex-row"
    >
      <input type="hidden" name="tab" value={tab} />
      {sort && <input type="hidden" name="sort" value={sort} />}
      <div className="flex w-full sm:max-w-[380px]">
        <Input
          key={`${tab}:${query}`}
          type="search"
          name="q"
          defaultValue={query}
          aria-label={quiet ? label : `Search by ${label.toLowerCase()}`}
          placeholder={label}
        />
      </div>
      <Button
        type="submit"
        variant={quiet ? "soft" : "primary"}
        className={cn(
          "min-h-12 px-[18px] text-[14px] font-semibold sm:min-h-10",
          !quiet && "shadow-(--shadow-cta-glow)",
        )}
      >
        Search
      </Button>
    </form>
  );
}
