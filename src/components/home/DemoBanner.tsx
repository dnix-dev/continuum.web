"use client";

import { useRef, useState } from "react";
import {
  ArrowRightIcon,
  ClockIcon,
  CloseIcon,
  HourglassIcon,
} from "@/components/ui/icons";
import { useAuth } from "@/context/AuthProvider";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";
import { isDemoEmail } from "@/lib/demo";
import { useDemoTimeLeft } from "./useDemoTimeLeft";

const HOUR_MS = 3_600_000;
const FOCUSABLE =
  'a[href], button:not(:disabled), input, select, textarea, [tabindex]:not([tabindex="-1"])';

// The demo account whose notice was closed. Held in memory only, so a reload
// or a new demo shows it again, with the time that is left.
let dismissedFor: string | undefined;

/** "About 11h left"; near the end, how little. */
function chipText(left: number) {
  if (left >= HOUR_MS) return `About ${Math.ceil(left / HOUR_MS)}h left`;
  const minutes = Math.ceil(left / 60_000);
  return minutes > 0 && minutes < 30 ? `${minutes} min left` : "Under 1h left";
}

/** Tells a demo visitor the library will go, and leads to how to keep it. */
export function DemoBanner({ className }: { className?: string }) {
  const { user } = useAuth();
  const { showView } = useView();
  const banner = useRef<HTMLElement>(null);
  const [closed, setClosed] = useState(dismissedFor);
  const left = useDemoTimeLeft(user?.joinedAt);
  const ending = left !== undefined && left < HOUR_MS;
  // The last warning shows even if the first notice was closed.
  if (!user || !isDemoEmail(user.email) || (closed === user.id && !ending))
    return null;

  const toBackup = () => {
    showView({ name: "settings" });
    // Backup sits below the fold; wait for Settings to be drawn.
    requestAnimationFrame(() => {
      const section = document.getElementById("backup")?.closest("section");
      section?.scrollIntoView({ block: "center" });
      // An accent ring around the card, which holds and then fades.
      const ring = "0 0 0 3px var(--accent), 0 0 0 9px var(--soft2)";
      section?.firstElementChild?.animate(
        [
          { boxShadow: ring },
          { boxShadow: ring, offset: 0.7 },
          { boxShadow: "0 0 0 3px transparent, 0 0 0 9px transparent" },
        ],
        { duration: 3000 },
      );
    });
  };

  const dismiss = () => {
    // Focus moves on to what follows, instead of going with the banner.
    const next = [...document.querySelectorAll<HTMLElement>(FOCUSABLE)].find(
      (element) =>
        !banner.current?.contains(element) &&
        element.getClientRects().length > 0 &&
        banner.current!.compareDocumentPosition(element) &
          Node.DOCUMENT_POSITION_FOLLOWING,
    );
    next?.focus();
    dismissedFor = user.id;
    setClosed(user.id);
  };

  return (
    <aside
      ref={banner}
      role={ending ? "status" : "region"}
      aria-label="Demo notice"
      className={cn(
        "flex min-h-[68px] items-center gap-3.5 rounded-[18px] px-3.5 py-3 max-sm:flex-wrap max-sm:items-start max-sm:gap-3 max-sm:p-3.5",
        ending
          ? "bg-(--ending-bg) shadow-[inset_0_0_0_1px_var(--ending-border)]"
          : "bg-[color-mix(in_srgb,var(--accent)_5%,var(--surface))] shadow-[inset_0_0_0_1px_var(--bord)]",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-[13px] [&_svg]:size-5",
          ending
            ? "bg-(--ending-tile) text-(--ending-icon) shadow-[inset_0_0_0_1px_var(--ending-border)]"
            : "bg-(--soft) text-accent shadow-[inset_0_0_0_1px_var(--bord)]",
        )}
      >
        <HourglassIcon />
      </span>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5">
        <p className="text-[14.5px] leading-5 font-bold text-primary max-sm:basis-full">
          {ending ? "Your demo ends soon" : "You're in a demo"}
        </p>
        {left !== undefined && (
          <span
            className={cn(
              "inline-flex h-[22px] items-center gap-1 rounded-full bg-surface px-2 text-[12px] font-bold max-sm:order-last max-sm:mt-2 [&_svg]:size-3",
              ending
                ? "text-(--ending-ink) shadow-[inset_0_0_0_1px_var(--ending-border)]"
                : "text-(--accent-strong) shadow-[inset_0_0_0_1px_var(--bord)]",
            )}
          >
            <ClockIcon />
            {chipText(left)}
          </span>
        )}
        <p
          className={cn(
            "basis-full text-[13px] leading-[1.45]",
            ending ? "text-(--ending-text)" : "text-secondary",
          )}
        >
          <span className="max-sm:hidden">
            {ending
              ? "Your library will be removed soon. Create an account now to keep it."
              : "Everything here is removed after about 12 hours. Create an account to keep your library."}
          </span>
          <span className="sm:hidden">
            {ending
              ? "Removed soon. Create an account to keep it."
              : "Removed after about 12 hours."}
          </span>
        </p>
      </div>
      <button
        type="button"
        onClick={toBackup}
        className={cn(
          "inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[12px] px-4 text-sm font-semibold outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] max-sm:order-last max-sm:min-h-12 max-sm:basis-full max-sm:text-[15px] [&_svg]:size-4",
          ending
            ? "bg-(--ending-action) text-(--ending-on-action) shadow-[0_6px_16px_-6px_rgb(28_24_48/0.5)]"
            : "bg-accent text-on-accent shadow-[0_6px_16px_-4px_var(--glow)] hover:bg-accent-hover",
        )}
      >
        Keep my library
        <span aria-hidden="true" className="flex max-sm:hidden">
          <ArrowRightIcon />
        </span>
      </button>
      {!ending && (
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss demo notice"
          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[12px] text-muted outline-none hover:bg-hover focus-visible:shadow-[0_0_0_3px_var(--ring)] max-sm:-mt-1 max-sm:-mr-1 [&_svg]:size-4"
        >
          <CloseIcon />
        </button>
      )}
    </aside>
  );
}
