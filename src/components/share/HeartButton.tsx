"use client";

import { useState } from "react";
import { heartShared } from "@/app/share/[token]/actions";
import { Tip } from "@/components/ui/tip";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { heartsShown } from "@/lib/hearts";
import { cn } from "@/lib/cn";

function Heart({ filled }: { filled: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.9 5 6.2 5c2 0 3.6 1.1 4.4 2.6h2.8C14.2 6.1 15.8 5 17.8 5c3.3 0 5.3 3.4 3.8 6.8C19.5 16.4 12 21 12 21z" />
    </svg>
  );
}

/**
 * Hearts a shared group, or takes the heart back; one per person. The count is
 * said only from a few hearts up. The creator sees the count but can't give
 * one. Changes at once and goes back if it could not be saved.
 */
export function HeartButton({
  token,
  hearts,
  hearted,
  own = false,
  className,
}: {
  token: string;
  hearts: number;
  hearted: boolean;
  /** The viewer made this group: no button, only the count. */
  own?: boolean;
  className?: string;
}) {
  const { show } = useToast();
  const [state, setState] = useState({ hearts, hearted });
  const [busy, setBusy] = useState(false);
  const shown = heartsShown(state.hearts);

  if (own) {
    return shown === undefined ? null : (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 text-[14px] text-muted",
          className,
        )}
      >
        <Heart filled />
        <span className="sr-only">Hearts:</span>
        {shown}
      </span>
    );
  }

  const toggle = async () => {
    if (busy) return;
    const before = state;
    const on = !before.hearted;
    setBusy(true);
    setState({
      hearts: Math.max(0, before.hearts + (on ? 1 : -1)),
      hearted: on,
    });
    try {
      const result = await heartShared(token, on);
      if (!result.ok) throw new Error("not saved");
      setState({ hearts: result.hearts, hearted: result.hearted });
    } catch {
      setState(before);
      show({
        variant: "error",
        title: "That didn’t work",
        description: "The heart wasn’t saved. Please try again.",
      });
    } finally {
      setBusy(false);
    }
  };

  const label = state.hearted ? "Remove your heart" : "Heart this group";
  return (
    <Tip label={label}>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={state.hearted}
        aria-label={shown === undefined ? label : `${label}, ${shown} hearts`}
        className={cn(
          // 36px to look at, 44px to hit.
          "relative inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13.5px] font-semibold outline-none after:absolute after:-inset-1 focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none",
          "transition-colors duration-(--dur-fast) ease-(--ease)",
          state.hearted
            ? "bg-pick/10 text-pick hover:bg-pick/15"
            : "bg-hover text-secondary hover:bg-selected hover:text-primary",
          className,
        )}
      >
        <Heart filled={state.hearted} />
        {shown !== undefined && <span aria-hidden="true">{shown}</span>}
      </button>
    </Tip>
  );
}
