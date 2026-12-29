import { SearchIcon } from "@/components/ui/icons";

export function FaqEmpty({
  query,
  onClear,
}: {
  query: string;
  onClear: () => void;
}) {
  return (
    <div className="mt-[30px] flex flex-col items-center gap-3 rounded-[20px] bg-surface px-4 py-8 text-center shadow-(--shadow-faq)">
      <span aria-hidden="true" className="text-muted [&_svg]:size-6">
        <SearchIcon />
      </span>
      <p className="text-[15px] font-semibold [overflow-wrap:anywhere] break-words">
        No questions match “{query}”
      </p>
      <button
        type="button"
        onClick={onClear}
        className="h-11 rounded-[12px] bg-(--soft) px-4 text-[14px] font-semibold text-(--accent-strong) shadow-[inset_0_0_0_1px_var(--bord)] outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]"
      >
        Clear search
      </button>
    </div>
  );
}
