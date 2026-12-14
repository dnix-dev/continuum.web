"use client";

import { Button } from "@/components/ui/Button";
import { CheckIcon, GripIcon } from "@/components/ui/icons";

/** "Order saved", for a moment after each change. */
function SavedChip({ className, live }: { className?: string; live: boolean }) {
  return (
    <span
      role={live ? "status" : undefined}
      aria-hidden={live ? undefined : true}
      className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-full bg-surface px-2.5 text-[12.5px] font-semibold text-accent-hover shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-3.5 ${className ?? ""}`}
    >
      <CheckIcon />
      Order saved
    </span>
  );
}

const DONE =
  "min-h-10 gap-2 rounded-[12px] px-4 text-sm font-semibold shadow-[0_6px_16px_color-mix(in_srgb,var(--accent)_30%,transparent)] focus-visible:shadow-[0_0_0_3px_var(--ring)] outline-none";

/**
 * The bar that stands in for the toolbar while a group is being put in order:
 * what is going on, a note when a change was kept, and the way out. On a
 * phone the way out is pinned to the bottom of the screen.
 */
export function ReorderBanner({
  saved,
  onDone,
}: {
  saved: boolean;
  onDone: () => void;
}) {
  return (
    <>
      <div
        role="region"
        aria-label="Reordering group"
        className="flex flex-wrap items-center gap-x-3.5 gap-y-2.5 rounded-[18px] bg-(--soft) px-3.5 py-3 shadow-[inset_0_0_0_1px_var(--bord)]"
      >
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-surface text-accent shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-5"
        >
          <GripIcon />
        </span>
        <div className="min-w-0 flex-1 basis-40">
          <p className="text-[15px] leading-5 font-bold text-primary">
            Reordering group
          </p>
          <p className="text-[13px] leading-[1.4] text-secondary">
            Drag the handle or use the arrows. Changes save automatically.
          </p>
        </div>
        {saved && <SavedChip live className="max-[639.98px]:hidden" />}
        <Button
          className={`${DONE} max-[639.98px]:hidden`}
          onClick={onDone}
          data-tour="group-reorder-done"
        >
          <CheckIcon />
          Done
        </Button>
        {saved && <SavedChip live={false} className="min-[640px]:hidden" />}
      </div>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface px-3.5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] min-[640px]:hidden">
        <Button className={`${DONE} h-12 w-full text-[15px]`} onClick={onDone}>
          <CheckIcon />
          Done
        </Button>
      </div>
    </>
  );
}
