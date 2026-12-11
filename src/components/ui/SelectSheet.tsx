"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CheckIcon } from "./icons";
import { Modal } from "./modal/Modal";
import type { SelectGroup, SelectOption } from "./Select";

/**
 * A Select's options as a bottom sheet, for a phone: the groups with their
 * labels, rows 48px tall, the chosen one tinted with a check. A listbox, so the
 * arrow keys, Home and End move between rows and Enter chooses; Escape or the
 * close button leaves it.
 */
export function SelectSheet({
  title,
  options,
  groups,
  value,
  onSelect,
  onClose,
}: {
  title: string;
  options?: SelectOption[];
  groups?: SelectGroup[];
  value?: string;
  onSelect: (value: string) => void;
  onClose: () => void;
}) {
  const list = useRef<HTMLDivElement>(null);
  const chosen = useRef<HTMLButtonElement>(null);

  const move = (event: KeyboardEvent) => {
    const rows = [
      ...(list.current?.querySelectorAll<HTMLElement>(
        "[role=option]:not([aria-disabled=true])",
      ) ?? []),
    ];
    if (!rows.length) return;
    const at = rows.indexOf(document.activeElement as HTMLElement);
    const to =
      event.key === "ArrowDown"
        ? (at + 1) % rows.length
        : event.key === "ArrowUp"
          ? (at - 1 + rows.length) % rows.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? rows.length - 1
              : -1;
    if (to === -1) return;
    event.preventDefault();
    rows[to].focus();
  };

  const row = (option: SelectOption): ReactNode => {
    const selected = option.value === value;
    return (
      <button
        key={option.value}
        ref={selected ? chosen : undefined}
        type="button"
        role="option"
        aria-selected={selected}
        aria-disabled={option.disabled || undefined}
        onClick={() => !option.disabled && onSelect(option.value)}
        className={cn(
          "flex min-h-12 w-full items-center gap-3 rounded-[12px] px-3 text-left text-[15.5px] outline-none focus-visible:shadow-(--shadow-field-focus)",
          option.tone === "accent" && "font-semibold text-accent-hover",
          selected
            ? "bg-accent-soft font-bold text-accent-hover"
            : "hover:bg-hover",
          option.disabled && "cursor-not-allowed text-muted",
        )}
      >
        {option.icon && (
          <span aria-hidden="true" className="shrink-0 [&_svg]:size-4">
            {option.icon}
          </span>
        )}
        <span className="min-w-0 flex-1">{option.label}</span>
        {selected && (
          <span
            aria-hidden="true"
            className="shrink-0 text-accent [&_svg]:size-[18px]"
          >
            <CheckIcon />
          </span>
        )}
      </button>
    );
  };

  return (
    <Modal title={title} size="sm" onClose={onClose} initialFocus={chosen}>
      <div
        ref={list}
        role="listbox"
        aria-label={title}
        onKeyDown={move}
        // Room under the last choice, clear of the phone's home bar.
        className="flex flex-col pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
      >
        {options?.map(row)}
        {groups?.map((group, index) => (
          <div
            key={group.label ?? index}
            role="group"
            aria-label={group.label}
            className={cn(index > 0 && "mt-1 border-t border-border pt-1")}
          >
            {group.label && (
              <p
                aria-hidden="true"
                className="px-3 pt-2.5 pb-1 text-[11.5px] font-bold tracking-[0.08em] text-muted uppercase"
              >
                {group.label}
              </p>
            )}
            {group.options.map(row)}
          </div>
        ))}
      </div>
    </Modal>
  );
}
