import { cn } from "@/lib/cn";
import type { TitleInfo } from "@/lib/titleInfo";

/**
 * Facts as small tiles in one row, each label above its value and each as wide
 * as its words. Text is one size in every tile: the row scrolls instead.
 */
export function FactGrid({ facts }: { facts: TitleInfo["facts"] }) {
  if (!facts.length) return null;
  return (
    // The tile cut off at the edge says there is more to see. The scrollbar
    // shows while the pointer is over the row.
    <dl
      className={cn(
        "flex min-w-0 snap-x gap-2 overflow-x-auto",
        // Not scrollbar-color: it can't tell a dragged thumb from a resting one.
        "[&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full",
        // Chrome doesn't redraw a thumb on hover by itself. It does when the row's
        // text colour changes, which the thumb then borrows.
        "text-transparent hover:text-(--hover) [&::-webkit-scrollbar-thumb]:bg-current [&::-webkit-scrollbar-thumb:active]:bg-(--field-border)!",
        // Firefox has none of the above.
        "supports-[-moz-appearance:none]:[scrollbar-width:thin] supports-[-moz-appearance:none]:[scrollbar-color:transparent_transparent] supports-[-moz-appearance:none]:hover:[scrollbar-color:var(--hover)_transparent]",
        "max-[719.98px]:[scrollbar-width:none] max-[719.98px]:[&::-webkit-scrollbar]:hidden",
      )}
    >
      {facts.slice(0, 5).map(({ label, value }) => (
        <div
          key={label}
          className="flex w-max flex-none snap-start flex-col rounded-[12px] bg-tint px-3 py-1.5 whitespace-nowrap max-[719.98px]:px-2"
        >
          <dt className="text-[8.5px] leading-normal font-bold tracking-[0.05em] text-muted uppercase min-[720px]:text-[10.5px]">
            {label}
          </dt>
          <dd
            // At the foot of the box, so values line up across the row.
            className="mt-auto text-xs font-semibold text-primary min-[720px]:text-sm"
          >
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
