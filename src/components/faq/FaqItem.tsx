import { ChevronDownIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { FaqEntry } from "@/lib/faq";
import { Highlight } from "./Highlight";

export function FaqItem({
  id,
  entry,
  query,
  open,
  onToggle,
}: {
  id: string;
  entry: FaqEntry;
  query: string;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      id={id}
      // Every background is the item's, so question and answer change together.
      // The end items take the card's corners, so the focus ring follows them.
      className={cn(
        "scroll-mt-24 border-border first:rounded-t-[20px] last:rounded-b-[20px] [&:not(:first-child)]:border-t",
        open
          ? "bg-[color-mix(in_srgb,var(--accent)_4%,var(--surface))] shadow-[inset_3px_0_0_var(--accent)] hover:bg-[color-mix(in_srgb,var(--accent)_7%,var(--surface))] has-[button:focus-visible]:shadow-[inset_3px_0_0_var(--accent),inset_0_0_0_3px_var(--ring)]"
          : "bg-surface hover:bg-tint has-[button:focus-visible]:shadow-[inset_0_0_0_3px_var(--ring)]",
      )}
    >
      <h3>
        <button
          type="button"
          id={`${id}-question`}
          data-question
          aria-expanded={open}
          aria-controls={`${id}-answer`}
          onClick={onToggle}
          className="flex min-h-[60px] w-full items-center gap-4 py-3 pr-3 pl-4 text-left text-[15px] font-semibold outline-none sm:min-h-16 sm:pr-4 sm:pl-[22px] sm:text-[15.5px]"
        >
          <span className="flex-1">
            <Highlight text={entry.question} query={query} />
          </span>
          <span
            aria-hidden="true"
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-[10px] transition-transform duration-[180ms] ease-out motion-reduce:transition-none [&_svg]:size-4",
              open
                ? "rotate-180 bg-(--soft) text-accent"
                : "bg-hover text-secondary",
            )}
          >
            <ChevronDownIcon />
          </span>
        </button>
      </h3>
      {/* A grid row going from 0fr to 1fr animates to the answer's own height. */}
      <div
        id={`${id}-answer`}
        role="region"
        aria-labelledby={`${id}-question`}
        className={cn(
          "grid transition-[grid-template-rows,visibility] duration-200 motion-reduce:transition-none",
          open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <p className="px-4 pb-[18px] text-[14.5px] leading-[1.65] text-secondary sm:pr-[70px] sm:pb-[22px] sm:pl-[22px]">
            <Highlight text={entry.answer} query={query} />
          </p>
        </div>
      </div>
    </div>
  );
}
