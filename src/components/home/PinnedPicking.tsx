"use client";

import type { ReactNode, Ref } from "react";
import { createPortal } from "react-dom";
import { CloseIcon, UnpinIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

const BASE =
  "inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[12px] text-sm font-semibold whitespace-nowrap outline-none transition-colors duration-(--dur-fast) ease-(--ease) focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none [&_svg]:size-4";
const SECONDARY = cn(
  BASE,
  "bg-surface px-3.5 text-primary shadow-[inset_0_0_0_1px_var(--border)] hover:bg-hover",
);
const GHOST = cn(BASE, "px-3 text-secondary hover:bg-hover");
/** As tall as the list and grid switch beside it, at every width. */
const HEADER =
  "h-12 rounded-md max-[1024px]:h-8 max-[1024px]:text-[13px] max-[1024px]:[&_svg]:size-3.5";

/** The quiet button that starts picking; only its icon on a phone. */
export function UnpinStart({
  ref,
  onClick,
}: {
  ref: Ref<HTMLButtonElement>;
  onClick: () => void;
}) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label="Select titles to unpin"
      title="Select titles to unpin"
      onClick={onClick}
      className={cn(SECONDARY, HEADER, "max-sm:w-8 max-sm:px-0")}
    >
      <UnpinIcon />
      <span className="max-sm:hidden">Unpin…</span>
    </button>
  );
}

function UnpinButton({
  count,
  onUnpin,
  className,
}: {
  count: number;
  onUnpin: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-disabled={!count}
      onClick={() => count && onUnpin()}
      className={cn(
        BASE,
        "px-3.5",
        count
          ? "bg-accent text-on-accent shadow-[0_6px_16px_-4px_var(--glow)]"
          : "cursor-default bg-hover text-muted",
        className,
      )}
    >
      <UnpinIcon />
      Unpin
      {count > 0 && (
        <span className="inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-surface px-1.5 text-xs font-bold text-(--accent-strong)">
          {count}
        </span>
      )}
    </button>
  );
}

/**
 * The controls while pinned titles are picked: in the section's header from
 * 640px, and a bar at the foot of the screen on a phone.
 */
export function PickControls({
  count,
  total,
  onSelectAll,
  onClear,
  onCancel,
  onUnpin,
}: {
  count: number;
  total: number;
  onSelectAll: () => void;
  onClear: () => void;
  onCancel: () => void;
  onUnpin: () => void;
}) {
  const all = count === total;
  const status = (text: ReactNode, className?: string) => (
    <p
      aria-live="polite"
      className={cn(
        "text-sm",
        count ? "font-semibold text-primary" : "text-muted",
        className,
      )}
    >
      {count ? `${count} selected` : text}
    </p>
  );
  return (
    <>
      <div className="flex items-center gap-3 max-sm:hidden">
        {/* Read out, not shown, where the header is too narrow for it. */}
        {status("Select titles to unpin", "max-md:sr-only")}
        <button
          type="button"
          className={cn(GHOST, HEADER)}
          onClick={all ? onClear : onSelectAll}
        >
          {all ? "Clear" : "Select all"}
        </button>
        <button
          type="button"
          className={cn(SECONDARY, HEADER)}
          onClick={onCancel}
        >
          Cancel
        </button>
        <UnpinButton count={count} onUnpin={onUnpin} className={HEADER} />
      </div>
      {/* On the body, so it is fixed to the screen wherever the page scrolls. */}
      {createPortal(
        <div
          role="region"
          aria-label="Selected pinned titles"
          className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-50 flex items-center gap-2 rounded-[18px] border border-border bg-surface py-2.5 pr-2.5 pl-4 shadow-lg transition-[opacity,translate] duration-200 motion-reduce:transition-none sm:hidden starting:translate-y-4 starting:opacity-0"
        >
          {status("Select titles")}
          <span className="flex-1" />
          <button
            type="button"
            className={cn(GHOST, "h-11")}
            onClick={all ? onClear : onSelectAll}
          >
            {all ? "Clear" : "All"}
          </button>
          <button
            type="button"
            aria-label="Cancel"
            onClick={onCancel}
            className={cn(BASE, "size-11 bg-hover text-primary")}
          >
            <CloseIcon />
          </button>
          <UnpinButton count={count} onUnpin={onUnpin} className="h-11" />
        </div>,
        document.body,
      )}
    </>
  );
}
