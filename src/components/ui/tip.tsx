"use client";

import { Tooltip } from "@base-ui/react/tooltip";
import type { ReactElement } from "react";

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
  children,
}: {
  label: string;
  side?: "top" | "bottom";
  /** The one element the hint belongs to. */
  children: ReactElement;
}) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger delay={150} closeDelay={0} render={children} />
      <Tooltip.Portal>
        <Tooltip.Positioner
          side={side}
          sideOffset={8}
          collisionPadding={8}
          className="z-60"
        >
          <Tooltip.Popup className="pointer-events-none rounded-[9px] bg-primary px-[11px] py-[7px] text-[0.75rem] font-semibold text-bg shadow-md transition-opacity duration-100 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none">
            {label}
            <Tooltip.Arrow className="data-[side=bottom]:-top-[3px] data-[side=top]:-bottom-[3px]">
              <span className="block size-2 rotate-45 rounded-[1px] bg-primary" />
            </Tooltip.Arrow>
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
