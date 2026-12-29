import { cn } from "@/lib/cn";
import type { FaqSectionData } from "@/lib/faq";

function Chip({
  label,
  count,
  selected,
  onClick,
}: {
  label: string;
  count: number;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        // 36px to look at, 44px to touch.
        "relative flex h-9 shrink-0 items-center gap-2 rounded-[18px] px-3.5 text-[13.5px] font-semibold whitespace-nowrap outline-none after:absolute after:inset-x-0 after:-inset-y-1 focus-visible:shadow-[0_0_0_3px_var(--ring)]",
        selected
          ? "bg-(--soft) text-(--accent-strong) shadow-[inset_0_0_0_1px_var(--bord)]"
          : "bg-surface text-secondary shadow-[inset_0_0_0_1px_var(--border)]",
      )}
    >
      {label}
      <span
        className={cn(
          "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11.5px]",
          selected ? "bg-surface" : "bg-hover",
        )}
      >
        {count}
      </span>
    </button>
  );
}

/** "All" and one chip per section, each counting what the search found. */
export function FaqChips({
  sections,
  selected,
  onSelect,
}: {
  sections: FaqSectionData[];
  selected?: string;
  onSelect: (heading?: string) => void;
}) {
  return (
    // The padding gives focus rings and touch areas room inside the scroller.
    <div
      role="group"
      aria-label="Sections"
      className="-mx-1 mt-2 -mb-1 flex gap-2 p-1 max-sm:-mr-4 max-sm:[scrollbar-width:none] max-sm:overflow-x-auto max-sm:pr-4 sm:flex-wrap max-sm:[&::-webkit-scrollbar]:hidden"
    >
      <Chip
        label="All"
        count={sections.reduce(
          (sum, { questions }) => sum + questions.length,
          0,
        )}
        selected={!selected}
        onClick={() => onSelect(undefined)}
      />
      {sections.map(({ heading, questions }) => (
        <Chip
          key={heading}
          label={heading}
          count={questions.length}
          selected={selected === heading}
          onClick={() => onSelect(heading)}
        />
      ))}
    </div>
  );
}
