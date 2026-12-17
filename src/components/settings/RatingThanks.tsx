"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { CloseIcon, HeartIcon } from "@/components/ui/icons";
import { TINT } from "./RatingHeader";
import { StarsRead } from "./RatingStars";

/** How long the box stays, in all, unless it is closed. */
const STAY_MS = 30_000;

/**
 * Thanks, in the place of the form, for half a minute. The clock waits while
 * the pointer is over the box or a key user is inside it, and carries on from
 * where it was.
 */
export function RatingThanks({
  stars,
  onEdit,
  onClose,
}: {
  stars: number;
  onEdit: () => void;
  /** `by` says whether a person closed it, or the clock ran out. */
  onClose: (by: "person" | "clock") => void;
}) {
  const [left, setLeft] = useState(STAY_MS);
  const leftRef = useRef(STAY_MS);
  const [over, setOver] = useState(false);
  const [inside, setInside] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const done = useRef(onClose);
  useEffect(() => {
    done.current = onClose;
  });

  // The words are read out and focus goes to them, so no one is lost.
  useEffect(() => heading.current?.focus(), []);

  const waiting = over || inside;
  useEffect(() => {
    if (waiting) return;
    const from = leftRef.current;
    const start = Date.now();
    const timer = setInterval(() => {
      const next = from - (Date.now() - start);
      leftRef.current = Math.max(0, next);
      setLeft(leftRef.current);
      if (next <= 0) {
        clearInterval(timer);
        done.current("clock");
      }
    }, 200);
    return () => clearInterval(timer);
  }, [waiting]);

  const seconds = Math.ceil(left / 1000);
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") onClose("person");
  };

  return (
    <section
      aria-label="Rate Continuum"
      onPointerEnter={() => setOver(true)}
      onPointerLeave={() => setOver(false)}
      // Only a key user's focus holds it: a click that sent the rating and
      // moved focus here is not someone staying to read.
      onFocus={(event) => {
        if ((event.target as HTMLElement).matches(":focus-visible")) {
          setInside(true);
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setInside(false);
        }
      }}
      onKeyDown={onKeyDown}
      className="overflow-hidden rounded-[20px] bg-[color-mix(in_srgb,var(--accent)_5%,var(--surface))] shadow-[inset_0_0_0_1px_var(--bord)] motion-safe:animate-[panel-in_180ms_ease-out]"
    >
      <p role="status" className="sr-only">
        Thanks! Your rating was saved.
      </p>
      <div className="grid grid-cols-[auto_1fr] gap-x-[18px] gap-y-3 px-4 pt-[18px] pb-4 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto] sm:px-6 sm:pt-[22px] sm:pb-[18px]">
        <span
          aria-hidden="true"
          className="col-start-1 row-start-1 flex size-14 items-center justify-center rounded-full bg-accent text-on-accent shadow-[0_8px_20px_-6px_var(--glow)] [&_svg]:size-[26px]"
        >
          <HeartIcon />
        </span>
        <button
          type="button"
          aria-label="Close"
          onClick={() => onClose("person")}
          className="col-start-2 row-start-1 flex size-9 shrink-0 cursor-pointer items-center justify-center self-start justify-self-end rounded-[12px] bg-surface text-secondary shadow-[inset_0_0_0_1px_var(--border)] outline-none hover:text-primary focus-visible:shadow-[inset_0_0_0_1px_var(--border),0_0_0_3px_var(--ring)] sm:col-start-4 sm:row-start-1 [&_svg]:size-4"
        >
          <CloseIcon />
        </button>
        <div className="col-span-2 row-start-2 min-w-0 sm:col-span-1 sm:col-start-2 sm:row-start-1">
          <h2
            ref={heading}
            tabIndex={-1}
            className="text-[18px] leading-7 font-bold text-primary outline-none"
          >
            Thanks for rating Continuum!
          </h2>
          <p className="mt-0.5 text-[14px] leading-[1.5] text-secondary">
            Your feedback helps shape what we build next. You can change your
            rating anytime.
          </p>
          <p className="mt-2 flex items-center gap-2.5 text-[13px] font-semibold text-secondary">
            <StarsRead value={stars} size={18} />
            You rated {stars} of 5
          </p>
        </div>
        <button
          type="button"
          onClick={onEdit}
          className={`${TINT} col-span-2 row-start-3 sm:col-span-1 sm:col-start-3 sm:row-start-1 sm:self-start`}
        >
          Edit rating
        </button>
      </div>
      <div className="flex items-center gap-3 px-4 pb-3.5 text-[12px] font-semibold text-muted sm:px-6">
        <span className="shrink-0 tabular-nums">Closes in {seconds}s</span>
        <span
          aria-hidden="true"
          className="h-1 flex-1 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--accent)_16%,var(--surface))]"
        >
          <span
            className="block h-full rounded-full bg-accent"
            style={{ width: `${(left / STAY_MS) * 100}%` }}
          />
        </span>
      </div>
    </section>
  );
}
