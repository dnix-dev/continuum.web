"use client";

import { useState } from "react";
import { heartShared } from "@/app/share/[token]/actions";
import { Tip } from "@/components/ui/tip";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { compactCount, heartsShown } from "@/lib/hearts";
import { cn } from "@/lib/cn";
import { LOCALE } from "@/lib/locale";

function Heart({
  filled,
  size = 16,
  pop = false,
}: {
  filled: boolean;
  size?: number;
  pop?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn(
        "shrink-0",
        pop && "animate-[heart-pop_160ms_ease-out] motion-reduce:animate-none",
      )}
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
  round = false,
  large = false,
  className,
}: {
  token: string;
  hearts: number;
  hearted: boolean;
  /** The viewer made this group: no button, only the count. */
  own?: boolean;
  /** A 36px circle while there is no number to show. */
  round?: boolean;
  /** The header's action button: 40px (44px on a phone), pink when on. */
  large?: boolean;
  className?: string;
}) {
  const { show } = useToast();
  const [state, setState] = useState({ hearts, hearted });
  const [busy, setBusy] = useState(false);
  const [pop, setPop] = useState(false);
  // Others are told the number from a few up.
  const shown = heartsShown(state.hearts);

  if (own) {
    // The sharer is always told the number, short, with the exact one on hover.
    const exact = `${state.hearts.toLocaleString(LOCALE)} ${state.hearts === 1 ? "like" : "likes"}`;
    return (
      <Tip label={exact} tap>
        <span
          tabIndex={0}
          className={cn(
            "inline-flex h-9 cursor-default items-center gap-1.5 rounded-full bg-hover px-3 text-[13.5px] font-semibold text-secondary tabular-nums outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] max-[499.98px]:h-8 max-[499.98px]:px-2.5 max-[499.98px]:text-[12.5px]",
            className,
          )}
        >
          <Heart filled />
          <span className="sr-only">Likes:</span>
          {compactCount(state.hearts)}
        </span>
      </Tip>
    );
  }

  const toggle = async () => {
    if (busy) return;
    const before = state;
    const on = !before.hearted;
    setBusy(true);
    setPop(on);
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
        description: "Your like wasn’t saved. Please try again.",
      });
    } finally {
      setBusy(false);
    }
  };

  const label = state.hearted ? "Remove your like" : "Like this group";
  return (
    <Tip
      label={state.hearted ? "You liked this group" : label}
      detail={
        shown === undefined
          ? state.hearted
            ? "Click to remove your like"
            : undefined
          : `${state.hearts.toLocaleString(LOCALE)} ${state.hearts === 1 ? "like" : "likes"}${state.hearted ? " · Click to remove yours" : ""}`
      }
    >
      <button
        type="button"
        onClick={toggle}
        aria-pressed={state.hearted}
        aria-label={shown === undefined ? label : `${label}, ${shown} likes`}
        className={cn(
          // 36px to look at, 44px to hit.
          "relative inline-flex items-center justify-center outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none",
          "transition-colors duration-(--dur-fast) ease-(--ease)",
          large
            ? cn(
                "h-8 min-w-8 gap-1.5 rounded-[12px] text-[13px] font-bold tabular-nums min-[720px]:h-9 min-[720px]:min-w-9 min-[1025px]:h-10 min-[1025px]:min-w-10 min-[1025px]:gap-2 min-[1025px]:text-[14px] [&_svg]:size-4 min-[720px]:[&_svg]:size-[18px] min-[1025px]:[&_svg]:size-5",
                // With a count the heart sits left of it; without, a square
                // with the heart in the middle.
                shown === undefined
                  ? "px-0"
                  : "pr-2.5 pl-2 min-[720px]:pr-3 min-[720px]:pl-2.5 min-[1025px]:pr-3.5 min-[1025px]:pl-3",
              )
            : cn(
                "h-9 gap-1.5 rounded-full text-[13.5px] font-semibold after:absolute after:-inset-1",
                round && shown === undefined ? "w-9 px-0" : "px-3",
                // The shared page's corner heart is smaller on a phone.
                round &&
                  "max-[499.98px]:h-8 max-[499.98px]:text-[12.5px] max-[499.98px]:[&_svg]:size-3.5",
                round &&
                  (shown === undefined
                    ? "max-[499.98px]:w-8"
                    : "max-[499.98px]:px-2.5"),
              ),
          state.hearted
            ? large
              ? "bg-(--heart-bg) text-(--heart-text) shadow-[inset_0_0_0_1px_var(--heart-line)]"
              : "bg-pick/10 text-pick hover:bg-pick/15"
            : "bg-hover text-secondary hover:bg-selected hover:text-primary",
          className,
        )}
      >
        <Heart
          filled={state.hearted}
          size={large ? 18 : 16}
          pop={pop && state.hearted}
        />
        {shown !== undefined && (
          <span aria-hidden="true">{compactCount(shown)}</span>
        )}
      </button>
    </Tip>
  );
}
