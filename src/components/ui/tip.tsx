"use client";

import { Tooltip } from "@base-ui/react/tooltip";
import { cloneElement, useEffect, useState, type ReactElement } from "react";
import { cn } from "@/lib/cn";

/**
 * A short hint above an element, on hover and on keyboard focus: dark, with an
 * arrow, drawn in a portal so a sidebar that clips its own overflow never cuts
 * it, and flipped below if there is no room. It opens after 150ms and closes
 * on Escape. The element should have its own accessible name; this is for
 * sighted users.
 */
export function Tip({
  label,
  side = "top",
  oneLine = false,
  detail,
  tap = false,
  children,
}: {
  label: string;
  /** A second, quieter line under the label. */
  detail?: string;
  side?: "top" | "bottom";
  /** Keeps a long label on one line, cut short with an ellipsis. */
  oneLine?: boolean;
  /** Also opens on a tap or click, and closes itself after a moment: for touch. */
  tap?: boolean;
  /** The one element the hint belongs to. */
  children: ReactElement;
}) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!tap || !open) return;
    const timer = setTimeout(() => setOpen(false), 2500);
    return () => clearTimeout(timer);
  }, [tap, open]);
  const trigger = tap
    ? cloneElement(children as ReactElement<{ onClick?: () => void }>, {
        onClick: () => setOpen(true),
      })
    : children;
  return (
    <Tooltip.Root {...(tap ? { open, onOpenChange: setOpen } : {})}>
      <Tooltip.Trigger delay={150} closeDelay={0} render={trigger} />
      <Tooltip.Portal>
        <Tooltip.Positioner
          side={side}
          sideOffset={8}
          collisionPadding={8}
          className="z-60"
          // A click on the hint is not a click on what it belongs to, though
          // React would pass it up from the portal as one.
          onClick={(event) => event.stopPropagation()}
        >
          <Tooltip.Popup
            className={cn(
              "pointer-events-none rounded-[9px] bg-primary px-[11px] py-[7px] text-[0.75rem] font-semibold text-bg shadow-md transition-opacity duration-100 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none",
              "max-w-[min(18rem,calc(100vw-2rem))] [overflow-wrap:anywhere]",
              oneLine && "truncate whitespace-nowrap",
            )}
          >
            {detail ? (
              <>
                <span className="block">{label}</span>
                <span className="mt-px block text-[0.75rem] font-medium opacity-70">
                  {detail}
                </span>
              </>
            ) : (
              label
            )}
            <Tooltip.Arrow className="data-[side=bottom]:-top-[3px] data-[side=top]:-bottom-[3px]">
              <span className="block size-2 rotate-45 rounded-[1px] bg-primary" />
            </Tooltip.Arrow>
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
