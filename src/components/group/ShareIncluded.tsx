"use client";

import { useId, useState, type ReactNode } from "react";
import { InfoButton, Note, type Notes } from "@/components/group/ShareNote";
import { ChevronDownIcon } from "@/components/ui/icons";
import { Switch } from "@/components/ui/Switch";
import { cn } from "@/lib/cn";

const PILL =
  "inline-flex h-[22px] shrink-0 items-center rounded-full px-2 text-[12px] font-bold whitespace-nowrap tabular-nums";
const NEUTRAL = "bg-selected text-secondary";
/** For nothing, or off. */
const QUIET = "text-muted shadow-[inset_0_0_0_1px_var(--border)]";

export interface IncludedOption {
  id: string;
  title: string;
  checked: boolean;
  onChange: (on: boolean) => void;
  disabled?: boolean;
  /** How this option reads in the closed section's summary. */
  summary: string;
  chip?: string;
  /** The chip is drawn quiet: a zero, or off. */
  quiet?: boolean;
  note: ReactNode;
}

/** What goes out with the link, closed to one row until asked for. */
export function ShareIncluded({
  options,
  notes,
}: {
  options: IncludedOption[];
  notes: Notes;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const on = options.filter((option) => option.checked);
  return (
    <section className="mt-3 rounded-[16px] bg-tint shadow-[inset_0_0_0_1px_var(--border)]">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`${open ? "Hide" : "Show"} what's included, ${on.length} of ${options.length} on`}
        onClick={() => {
          notes.close();
          setOpen(!open);
        }}
        className="flex min-h-14 w-full cursor-pointer items-center gap-2.5 rounded-[16px] py-2.5 pr-3 pl-3.5 text-left outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] sm:min-h-[52px]"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-[14px] leading-tight font-bold text-primary">
            What&apos;s included
          </span>
          {!open && (
            <span className="block truncate text-[12px] text-muted">
              {on.map((option) => option.summary).join(" · ") ||
                "Nothing extra shared"}
            </span>
          )}
        </span>
        <span
          className={cn(
            PILL,
            on.length
              ? "bg-(--soft) text-(--accent-strong) shadow-[inset_0_0_0_1px_var(--bord)]"
              : NEUTRAL,
          )}
        >
          {on.length} of {options.length} on
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "flex shrink-0 text-muted transition-transform duration-150 motion-reduce:transition-none [&_svg]:size-[18px]",
            open && "rotate-180",
          )}
        >
          <ChevronDownIcon />
        </span>
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="border-t border-border px-1.5 pt-1 pb-1.5"
      >
        {options.map((option) => (
          <div key={option.id} className="px-2">
            <div className="flex min-h-[52px] items-center gap-1.5 sm:min-h-11">
              <span
                id={`${panelId}-${option.id}`}
                className="max-w-[200px] min-w-0 text-[13.5px] leading-tight font-semibold text-primary"
              >
                {option.title}
              </span>
              <InfoButton id={option.id} title={option.title} notes={notes} />
              <span className="ml-auto flex shrink-0 items-center gap-2">
                {option.chip !== undefined && (
                  <span className={cn(PILL, option.quiet ? QUIET : NEUTRAL)}>
                    {option.chip}
                  </span>
                )}
                <Switch
                  checked={option.checked}
                  onCheckedChange={option.onChange}
                  disabled={option.disabled}
                  aria-labelledby={`${panelId}-${option.id}`}
                />
              </span>
            </div>
            <Note id={option.id} notes={notes} className="mb-2">
              {option.note}
            </Note>
          </div>
        ))}
      </div>
    </section>
  );
}
