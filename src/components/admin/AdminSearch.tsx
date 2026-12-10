import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { AdminTab } from "./AdminTabs";

/** A plain form: the search is part of the address. */
export function AdminSearch({
  tab,
  query,
  label,
}: {
  tab: AdminTab;
  query: string;
  label: string;
}) {
  return (
    <form action="/admin" className="mt-3 flex max-w-md gap-2">
      <input type="hidden" name="tab" value={tab} />
      <Input
        key={`${tab}:${query}`}
        type="search"
        name="q"
        defaultValue={query}
        aria-label={`Search by ${label.toLowerCase()}`}
        placeholder={label}
      />
      <Button type="submit" variant="soft" className="min-h-10">
        Search
      </Button>
    </form>
  );
}
