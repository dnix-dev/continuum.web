import { Button } from "@/components/ui/Button";
import { SortIcon } from "@/components/ui/icons";
import { useEntryEditing } from "./EntryEditing";

/** Flips a grouped list between oldest first and newest first. */
export function SortButton({ groupName }: { groupName: string }) {
  const editing = useEntryEditing();
  if (!editing) return null;

  const current = editing.newestFirst ? "Newest first" : "Oldest first";

  return (
    <Button
      variant="secondary"
      className="px-3 text-caption whitespace-nowrap"
      aria-label={`${current}: ${groupName}. Reverse the order`}
      onClick={editing.toggleSort}
    >
      <SortIcon />
      {current}
    </Button>
  );
}
