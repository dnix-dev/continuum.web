"use client";

import { RefreshIcon } from "@/components/ui/icons";
import { Tip } from "@/components/ui/tip";
import { cn } from "@/lib/cn";
import { timeAgo } from "@/lib/relativeTime";

/** What a finished check found, to say beside the button. */
export interface FreshItems {
  count: number;
  /** The plural noun: "episodes", "chapters", "movies". */
  noun: string;
  /** Takes the reader to them; the pill goes once it has. */
  onOpen: () => void;
}

/**
 * The title header's "Check updates": an icon button whose words are a tooltip
 * (with when this device last checked). While it runs the icon spins and the
 * button is off; after a check that found something, a pill beside it says how
 * many and takes you to them.
 */
export function CheckUpdatesButton({
  checking,
  waitLeft = 0,
  onCheck,
  lastChecked,
  fresh,
}: {
  checking: boolean;
  /** Seconds the server asked to wait: the button is off until they pass. */
  waitLeft?: number;
  onCheck: () => void;
  lastChecked?: number;
  fresh?: FreshItems;
}) {
  return (
    <>
      {fresh && fresh.count > 0 && (
        <button
          type="button"
          onClick={fresh.onOpen}
          className="inline-flex h-8 shrink-0 items-center gap-2 rounded-[12px] bg-accent-soft px-3.5 text-[13px] font-bold whitespace-nowrap text-accent-hover shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_26%,transparent)] outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] max-[719.98px]:px-3 min-[720px]:h-9 min-[1025px]:h-10 min-[1025px]:text-sm"
        >
          <span
            aria-hidden="true"
            className="size-2 shrink-0 rounded-full bg-accent"
          />
          {fresh.count} new
          <span className="max-[719.98px]:sr-only">
            {" "}
            {fresh.count === 1 ? fresh.noun.replace(/s$/, "") : fresh.noun}
          </span>
        </button>
      )}
      <Tip
        side="bottom"
        label={checking ? "Checking…" : "Check updates"}
        detail={
          waitLeft > 0
            ? `Available again in ${waitLeft} s`
            : !checking && lastChecked
              ? `Last checked ${timeAgo(lastChecked)}`
              : undefined
        }
      >
        <button
          type="button"
          aria-label="Check updates"
          aria-busy={checking}
          disabled={checking || waitLeft > 0}
          onClick={onCheck}
          className={cn(
            "inline-flex size-8 shrink-0 items-center justify-center rounded-[12px] transition-[background-color,color,scale] duration-(--dur-fast) ease-(--ease) outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none min-[720px]:size-9 min-[1025px]:size-10 [&_svg]:size-4 min-[720px]:[&_svg]:size-[18px] min-[1025px]:[&_svg]:size-5",
            checking
              ? "bg-accent-soft text-accent-hover"
              : "bg-hover text-primary hover:bg-selected active:scale-[0.97] disabled:opacity-50 disabled:active:scale-100 motion-reduce:active:scale-100",
          )}
        >
          <span
            className={cn(
              "inline-flex",
              checking && "animate-spin motion-reduce:animate-none",
            )}
          >
            <RefreshIcon />
          </span>
        </button>
      </Tip>
    </>
  );
}
