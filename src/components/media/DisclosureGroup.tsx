"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronIcon, DoneIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { OPEN_GROUP, scrollTo } from "@/lib/jumpTo";
import { STATUS_LABEL, type Status } from "@/lib/status";

/**
 * A collapsible season or range of chapters, as a card. The header is one
 * button, apart from the action, which sits beside it while open. Closed
 * groups don't render their contents.
 */
export function DisclosureGroup({
  title,
  headingLevel: Heading,
  summary,
  status,
  defaultOpen,
  action,
  jumpId,
  className,
  children,
}: {
  title: ReactNode;
  headingLevel: "h2" | "h3";
  /** How many are finished, as "3/8". */
  summary: string;
  status: Status;
  defaultOpen: boolean;
  /** Buttons on the header line, shown while open. */
  action?: ReactNode;
  /** Lets a jump button open this group and bring it into view. */
  jumpId?: string;
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const titleId = `${id}-title`;
  const panelId = `${id}-panel`;
  const showAction = open && Boolean(action);
  const [done, total] = summary.split("/").map(Number);
  const root = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLButtonElement>(null);

  // A jump button asks: open, then go there once the rows are drawn.
  useEffect(() => {
    if (!jumpId) return;
    const onOpen = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== jumpId) return;
      setOpen(true);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (root.current) scrollTo(root.current);
          head.current?.focus({ preventScroll: true });
        }),
      );
    };
    window.addEventListener(OPEN_GROUP, onOpen);
    return () => window.removeEventListener(OPEN_GROUP, onOpen);
  }, [jumpId]);

  return (
    <div
      ref={root}
      id={jumpId}
      className={cn(
        "scroll-mt-4 overflow-hidden rounded-[16px] bg-surface",
        open
          ? // An open one keeps room under its entries.
            "pb-3 shadow-[0_0_0_1.5px_var(--accent-line)]"
          : "shadow-[0_0_0_1px_var(--border)]",
        className,
      )}
    >
      <div
        className={cn(
          "group/head flex min-h-14 items-stretch transition-colors duration-(--dur-fast) ease-(--ease) min-[720px]:min-h-15",
          open ? "bg-accent-soft" : "hover:bg-tint",
        )}
      >
        <Heading className="flex min-w-0 flex-1">
          <button
            ref={head}
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen(!open)}
            className={cn(
              "flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-[16px] pl-3 text-left outline-none focus-visible:shadow-[inset_0_0_0_3px_var(--ring)] min-[720px]:gap-3 min-[720px]:pl-3.5",
              showAction ? "pr-2" : "pr-3 min-[720px]:pr-3.5",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-[9px] transition-colors duration-(--dur-fast) ease-(--ease) min-[720px]:size-7 [&_svg]:size-4 [&_svg]:stroke-[2.3]",
                open
                  ? "bg-surface text-(--accent-strong) shadow-[inset_0_0_0_1px_var(--accent-line)]"
                  : "bg-hover text-secondary group-hover/head:bg-selected",
              )}
            >
              <span
                className={cn(
                  "flex transition-transform duration-[160ms] ease-(--ease) motion-reduce:transition-none",
                  open && "rotate-90",
                )}
              >
                <ChevronIcon />
              </span>
            </span>
            <span
              id={titleId}
              className="min-w-0 flex-1 text-[15.5px] font-bold"
            >
              {title}
            </span>
            {status === "progress" && (
              // The count beside it already says this.
              <span
                aria-hidden="true"
                className={cn(
                  "h-[5px] w-14 shrink-0 overflow-hidden rounded-[9px] bg-selected",
                  showAction && "max-[719.98px]:hidden",
                )}
              >
                <span
                  className="block h-full rounded-[9px] bg-accent"
                  style={{ width: `${(done / total) * 100}%` }}
                />
              </span>
            )}
            <span
              className={cn(
                "inline-flex h-[26px] shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-bold tabular-nums [&_svg]:size-3.5",
                status === "done"
                  ? "bg-(--success-soft) text-(--success-text)"
                  : cn(
                      "text-(--accent-strong)",
                      open ? "bg-surface" : "bg-hover",
                    ),
              )}
            >
              {status === "done" && <DoneIcon />}
              <span className="sr-only">{STATUS_LABEL[status]}</span>
              {summary}
            </span>
          </button>
        </Heading>
        {showAction && (
          <div className="flex shrink-0 items-center gap-2 pr-3 min-[720px]:pr-3.5">
            {action}
          </div>
        )}
      </div>
      <div id={panelId} role="region" aria-labelledby={titleId} hidden={!open}>
        {open && children}
      </div>
    </div>
  );
}
