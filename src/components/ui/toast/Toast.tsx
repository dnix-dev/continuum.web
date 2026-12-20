"use client";

import { useRef, useState, type PointerEvent } from "react";
import {
  AlertIcon,
  CheckIcon,
  CloseIcon,
  InfoIcon,
  TrashIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import {
  DESKTOP_EXTRA,
  DURATION,
  EXIT_MS,
  type ToastAction,
  type ToastItem,
  type ToastVariant,
} from "./types";
import { useCountdown } from "./useCountdown";
import { Marquee } from "@/components/ui/Marquee";

const SWIPE_PX = 60;
const FLICK_PX_PER_MS = 0.5;

// The tile at the left: a tint and an icon for each kind, so the kind is never
// told by colour alone.
const TILE: Record<ToastVariant, { style: string; icon: React.ReactNode }> = {
  success: { style: "bg-accent-soft text-accent-hover", icon: <CheckIcon /> },
  undo: { style: "bg-danger/10 text-danger", icon: <TrashIcon /> },
  error: { style: "bg-danger/10 text-danger", icon: <AlertIcon /> },
  info: { style: "bg-hover text-secondary", icon: <InfoIcon /> },
  loading: { style: "bg-accent-soft", icon: null },
};

/** A spinner; still dots for anyone who asked for less motion. */
function Spinner() {
  return (
    <>
      <span
        aria-hidden="true"
        className="size-4 animate-spin rounded-full border-[2.5px] border-accent/25 border-t-accent motion-reduce:hidden"
      />
      <span
        aria-hidden="true"
        className="hidden gap-0.5 motion-reduce:flex [&>i]:size-1 [&>i]:rounded-full [&>i]:bg-accent"
      >
        <i />
        <i />
        <i />
      </span>
    </>
  );
}

/**
 * One notification: an icon tile, a short title, an optional muted line, one
 * action (or two, on their own line) and a close button. Its timer pauses while it is pointed at, has
 * focus, is being swiped or the tab is hidden.
 */
export function Toast({
  toast,
  hidden,
  onClose,
  onRemove,
}: {
  toast: ToastItem;
  /** The tab isn't showing. */
  hidden: boolean;
  /** Dismissed by you or by running out. */
  onClose: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const { variant, title, description, action, secondary, id } = toast;
  // Asked once: a toast only ever draws in the browser.
  const [desktop] = useState(
    () => window.matchMedia("(min-width: 1025px)").matches,
  );
  const duration =
    (toast.duration ?? DURATION[variant]) + (desktop ? DESKTOP_EXTRA : 0);
  const [pointed, setPointed] = useState(false);
  const [focused, setFocused] = useState(false);
  const [swiping, setSwiping] = useState(false);
  const card = useRef<HTMLElement>(null);
  const start = useRef<{ x: number; y: number; at: number } | null>(null);

  useCountdown(
    duration,
    pointed || focused || swiping || hidden || Boolean(toast.leaving),
    toast.stamp,
    () => onClose(id),
  );

  const move = (x: number, y: number, animate: boolean) => {
    const element = card.current;
    if (!element) return;
    element.style.setProperty(
      "transition",
      animate
        ? `transform ${EXIT_MS}ms ease-out, opacity ${EXIT_MS}ms`
        : "none",
    );
    element.style.setProperty(
      "transform",
      x || y ? `translate(${x}px, ${y}px)` : "",
    );
  };
  const down = (event: PointerEvent<HTMLElement>) => {
    // Swiping is for fingers; a mouse has the close button.
    if (event.pointerType !== "touch") return;
    if ((event.target as HTMLElement).closest("button, a")) return;
    start.current = { x: event.clientX, y: event.clientY, at: event.timeStamp };
    setSwiping(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const drag = (event: PointerEvent<HTMLElement>) => {
    const from = start.current;
    if (!from) return;
    // Down or sideways, not up.
    move(event.clientX - from.x, Math.max(0, event.clientY - from.y), false);
  };
  const end = (event: PointerEvent<HTMLElement>) => {
    const from = start.current;
    start.current = null;
    setSwiping(false);
    if (!from) return;
    const dx = event.clientX - from.x;
    const dy = Math.max(0, event.clientY - from.y);
    const distance = Math.max(Math.abs(dx), dy);
    const speed = distance / Math.max(1, event.timeStamp - from.at);
    if (distance > SWIPE_PX || (distance > 20 && speed > FLICK_PX_PER_MS)) {
      if (card.current) card.current.style.opacity = "0";
      move(dx > dy ? Math.sign(dx) * 200 : 0, dx > dy ? 0 : 120, true);
      onClose(id);
    } else move(0, 0, true);
  };

  const tile = TILE[variant];
  const failed = variant === "error";

  return (
    <article
      ref={card}
      // Errors are announced at once; the rest wait for a pause.
      role={failed ? "alert" : "status"}
      aria-live={failed ? "assertive" : "polite"}
      aria-atomic="true"
      onPointerEnter={(event) =>
        event.pointerType !== "touch" && setPointed(true)
      }
      onPointerLeave={() => setPointed(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
      }}
      onPointerDown={down}
      onPointerMove={drag}
      onPointerUp={end}
      onPointerCancel={end}
      onAnimationEnd={(event) => {
        if (toast.leaving && event.target === event.currentTarget) onRemove(id);
      }}
      className={cn(
        "pointer-events-auto relative flex w-max max-w-[27.5rem] min-w-80 touch-none items-center gap-3 overflow-hidden rounded-[16px] border border-border bg-raised p-3 shadow-(--shadow-toast) max-sm:w-full max-sm:max-w-none max-sm:min-w-0 min-[1025px]:gap-3.5 min-[1025px]:px-5 min-[1025px]:py-4",
        secondary && "flex-wrap",
        toast.leaving
          ? "animate-[toast-out_140ms_ease-in_forwards]"
          : "animate-[toast-in_180ms_ease-out]",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-[10px] [&_svg]:size-[18px]",
          tile.style,
        )}
      >
        {variant === "loading" ? <Spinner /> : tile.icon}
      </span>
      <div className="min-w-0 flex-1">
        <p
          title={title}
          className="min-w-0 text-sm leading-tight font-semibold text-primary"
        >
          <Marquee>{title}</Marquee>
        </p>
        {description && (
          <p
            title={typeof description === "string" ? description : undefined}
            className="mt-px text-[0.78125rem] leading-tight break-words text-muted [&_svg]:mx-px [&_svg]:inline [&_svg]:size-3.5 [&_svg]:align-[-2px]"
          >
            {description}
          </p>
        )}
      </div>
      {action && !secondary && (
        <ActionButton
          action={action}
          id={id}
          failed={failed}
          onClose={onClose}
        />
      )}
      {variant !== "loading" && (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={() => onClose(id)}
          // A finger swipes instead.
          className="flex size-7 shrink-0 items-center justify-center rounded-[9px] text-muted transition-colors duration-(--dur-fast) ease-(--ease) outline-none hover:bg-hover focus-visible:shadow-(--shadow-add-focus) motion-reduce:transition-none pointer-coarse:hidden [&_svg]:size-3.5"
        >
          <CloseIcon />
        </button>
      )}
      {action && secondary && (
        <div className="order-last flex basis-full gap-2 [&>button]:flex-1 [&>button]:justify-center">
          <ActionButton
            action={action}
            id={id}
            failed={failed}
            onClose={onClose}
          />
          <ActionButton action={secondary} id={id} quiet onClose={onClose} />
        </div>
      )}
      {variant === "undo" && Number.isFinite(duration) && (
        <span
          key={toast.stamp}
          aria-hidden="true"
          style={{
            animation: `toast-bar ${duration}ms linear forwards`,
            animationPlayState:
              pointed || focused || swiping || hidden ? "paused" : "running",
          }}
          className="absolute bottom-0 left-0 h-[3px] w-full origin-left bg-accent opacity-90 motion-reduce:[animation-timing-function:steps(1,end)]"
        />
      )}
    </article>
  );
}

function ActionButton({
  action,
  id,
  failed,
  quiet,
  onClose,
}: {
  action: ToastAction;
  id: string;
  failed?: boolean;
  /** The second of two: plain, beside the accented one. */
  quiet?: boolean;
  onClose: (id: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        action.onSelect();
        onClose(id);
      }}
      className={cn(
        "relative inline-flex h-8 shrink-0 items-center rounded-[10px] px-3 text-[0.84375rem] font-semibold transition-colors duration-(--dur-fast) ease-(--ease) outline-none after:absolute after:-inset-1 focus-visible:shadow-(--shadow-add-focus) motion-reduce:transition-none",
        failed
          ? "bg-danger/10 text-danger hover:bg-danger/15"
          : quiet
            ? "bg-hover text-primary hover:bg-selected"
            : "bg-accent-soft text-accent-hover hover:bg-accent/15",
      )}
    >
      {action.label}
    </button>
  );
}
