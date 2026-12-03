"use client";

import { useRef, type KeyboardEvent } from "react";
import { Select } from "@/components/ui/Select";
import { cn } from "@/lib/cn";
import { PAGE_SIZES } from "@/lib/paginate";

/** Past this many sizes, a menu is clearer than a row of buttons. */
const ROW_LIMIT = 5;

/**
 * How many to a page: a row of choices on a desktop, a full-width menu on a
 * phone. Many sizes are a menu on both.
 */
export function PageSizeControl({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (size: number) => void;
  /** Names the control for screen readers. */
  label: string;
}) {
  const row = PAGE_SIZES.length <= ROW_LIMIT;
  const menu = (
    <div
      className={cn("w-full", row ? "min-[720px]:hidden" : "min-[720px]:w-44")}
    >
      <Select
        prefix="Per page"
        aria-label={label}
        value={String(value)}
        onValueChange={(next) => onChange(Number(next))}
        options={PAGE_SIZES.map((one) => ({
          value: String(one),
          label: String(one),
        }))}
      />
    </div>
  );
  if (!row) return menu;
  return (
    <>
      {menu}
      <Row value={value} onChange={onChange} label={label} />
    </>
  );
}

function Row({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (size: number) => void;
  label: string;
}) {
  const sizes: number[] = [...PAGE_SIZES];
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const move = (to: number) => {
    const next = sizes[(to + sizes.length) % sizes.length];
    onChange(next);
    buttons.current[sizes.indexOf(next)]?.focus();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const at = sizes.indexOf(value);
    if (event.key === "ArrowRight" || event.key === "ArrowDown") move(at + 1);
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") move(at - 1);
    else return;
    event.preventDefault();
  };

  return (
    <div className="hidden items-center gap-2.5 min-[720px]:flex">
      <span className="text-[13.5px] text-muted">Per page</span>
      <div
        role="radiogroup"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="flex gap-0.5 rounded-[14px] bg-hover p-[3px]"
      >
        {sizes.map((one, index) => {
          const selected = one === value;
          return (
            <button
              key={one}
              ref={(element) => {
                buttons.current[index] = element;
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(one)}
              className={cn(
                "h-[34px] min-w-[38px] rounded-[11px] px-2 text-[13.5px] font-semibold tabular-nums transition-colors duration-(--dur-fast) ease-(--ease) outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none",
                selected
                  ? "bg-surface text-accent-hover shadow-(--shadow-tab)"
                  : "text-secondary hover:text-primary",
              )}
            >
              {one}
            </button>
          );
        })}
      </div>
    </div>
  );
}
