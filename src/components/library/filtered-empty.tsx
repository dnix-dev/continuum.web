import { AddButton } from "@/components/layout/AddButton";
import { CloseIcon, SearchMinusIcon } from "@/components/ui/icons";

/**
 * What the list says when filters leave nothing: clearing them is the one
 * useful next step, so it is the one solid button here.
 */
export function FilteredEmpty({
  onClear,
  title = "Nothing matches these filters",
  hint = "Try removing a filter to see more of your library.",
  action = "Clear filters",
}: {
  onClear: () => void;
  title?: string;
  hint?: string;
  action?: string;
}) {
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-surface px-6 py-9 text-center"
    >
      <span
        aria-hidden="true"
        className="flex size-12 items-center justify-center rounded-md bg-accent-soft text-accent-hover [&_svg]:size-6"
      >
        <SearchMinusIcon />
      </span>
      <h2 className="text-[1.0625rem] font-bold">{title}</h2>
      <p className="text-secondary">{hint}</p>
      <AddButton
        label={action}
        icon={<CloseIcon />}
        className="mt-1"
        onClick={onClear}
      />
    </div>
  );
}
