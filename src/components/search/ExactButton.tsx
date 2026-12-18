"use client";

import { Tooltip } from "@base-ui/react/tooltip";
import { useEffect, useId, useState } from "react";
import { CheckIcon, QuoteIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

const DESCRIPTION =
  "Only titles named exactly as you type. No spelling help or near matches.";

// Dark in light mode and light in dark mode, like the app's other hints.
const BUBBLE =
  "rounded-[12px] bg-primary px-[13px] py-2.5 text-left text-[12.5px] leading-[1.45] text-bg shadow-md";

/**
 * The Exact match toggle, at the end of the search field. Hover or keyboard
 * focus explains it; on touch and phones, turning it on says so for a moment
 * under the field.
 */
export function ExactButton({
  exact,
  onChange,
}: {
  exact: boolean;
  onChange: (exact: boolean) => void;
}) {
  const descriptionId = useId();
  const [tip, setTip] = useState(false);
  useEffect(() => {
    if (!tip) return;
    const hide = () => setTip(false);
    const timer = setTimeout(hide, 3000);
    document.addEventListener("pointerdown", hide);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("pointerdown", hide);
    };
  }, [tip]);

  return (
    <>
      <Tooltip.Root disabled={tip}>
        <Tooltip.Trigger
          delay={300}
          closeDelay={0}
          render={
            <button
              type="button"
              aria-label="Exact match"
              aria-pressed={exact}
              aria-describedby={descriptionId}
              onClick={(event) => {
                // Safari does not focus a clicked button by itself.
                event.currentTarget.focus();
                onChange(!exact);
                setTip(
                  !exact &&
                    window.matchMedia(
                      "(max-width: 639.98px), (pointer: coarse)",
                    ).matches,
                );
              }}
              className={cn(
                "inline-flex h-9 shrink-0 cursor-pointer items-center gap-[7px] rounded-[11px] pr-[11px] pl-2.5 text-[13px] font-semibold whitespace-nowrap outline-none focus-visible:outline-[3px] focus-visible:outline-(--ring) sm:h-[34px]",
                "[&_svg]:size-4",
                exact
                  ? "bg-(--soft) text-(--accent-strong) shadow-[inset_0_0_0_1px_var(--bord)]"
                  : "bg-selected text-secondary hover:bg-[color-mix(in_srgb,var(--text)_11%,transparent)]",
              )}
            />
          }
        >
          <QuoteIcon />
          Exact
          {exact && (
            <span aria-hidden="true" className="flex [&_svg]:!size-3">
              <CheckIcon />
            </span>
          )}
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Positioner
            side="bottom"
            align="end"
            // Past the foot of the field, not only of the button.
            sideOffset={15}
            collisionPadding={8}
            className="z-60"
          >
            <Tooltip.Popup className={cn(BUBBLE, "w-[262px]")}>
              <span className="block text-[13px] font-bold">Exact match</span>
              <span className="block opacity-80">{DESCRIPTION}</span>
              <Tooltip.Arrow className="data-[side=bottom]:-top-[5px] data-[side=top]:-bottom-[5px]">
                <span className="block size-2.5 rotate-45 rounded-[1px] bg-primary" />
              </Tooltip.Arrow>
            </Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
      <span id={descriptionId} className="sr-only">
        {DESCRIPTION}
      </span>
      {/* Always there, so a screen reader hears what appears in it. It lies
          over the page and moves nothing. */}
      <div
        role="status"
        className="absolute top-full right-0 z-30 mt-2 w-[min(250px,calc(100vw-2rem))]"
      >
        {tip && (
          <div className={BUBBLE}>
            <span className="block text-[13px] font-bold">Exact match on</span>
            <span className="block opacity-80">
              Only titles named exactly as you type.
            </span>
            <span
              aria-hidden="true"
              className="absolute -top-1 right-8 size-2.5 rotate-45 rounded-[1px] bg-primary"
            />
          </div>
        )}
      </div>
    </>
  );
}
