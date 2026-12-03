import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { SortIcon } from "@/components/ui/icons";
import { useEntryEditing } from "./EntryEditing";

/** Flips a grouped list between oldest first and newest first. */
export function SortButton({
  groupName,
  className,
}: {
  groupName: string;
  className?: string;
}) {
  const editing = useEntryEditing();
  if (!editing) return null;

  const current = editing.newestFirst ? "Newest first" : "Oldest first";

  return (
    <Button
      variant="soft"
      className={cn(
        "min-h-10 rounded-[12px] px-3.5 text-sm font-semibold whitespace-nowrap focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-4",
        className,
      )}
      aria-label={`${current}: ${groupName}. Reverse the order`}
      onClick={editing.toggleSort}
    >
      <SortIcon />
      {current}
    </Button>
  );
}
