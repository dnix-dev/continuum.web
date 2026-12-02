"use client";

import { DemoButton } from "@/components/auth/DemoButton";
import { openAuth } from "@/components/auth/openAuth";
import { ClockIcon } from "@/components/ui/icons";

/** The same two ways in, for readers who scrolled to the end. */
export function ClosingCta() {
  return (
    <section
      aria-labelledby="closing"
      className="mx-auto w-full max-w-[1160px] overflow-hidden rounded-[calc(var(--radius-lg)+8px)] border border-(--cta-line) bg-(image:--cta-bg) px-6 py-16 text-center sm:px-10"
    >
      <h2
        id="closing"
        className="text-[2.125rem] leading-tight font-bold text-balance"
      >
        Ready to keep your place?
      </h2>
      <p className="mx-auto mt-4 max-w-[440px] leading-[1.6] text-balance text-secondary">
        Add what you&apos;re watching or reading now, and it&apos;s easy to pick
        up later. Continuum is free.
      </p>
      <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-start">
        <DemoButton className="w-full px-[26px] shadow-[0_8px_20px_-6px_color-mix(in_srgb,var(--accent)_55%,transparent)] sm:w-auto" />
        <button
          type="button"
          onClick={() => openAuth("sign-up")}
          className="inline-flex min-h-11 items-center justify-center rounded-md border border-border bg-surface px-[26px] text-body font-semibold text-primary transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Create account
        </button>
      </div>
      <p className="mt-4 flex items-center justify-center gap-1.5 text-caption text-secondary">
        <span aria-hidden="true" className="[&_svg]:size-3.5">
          <ClockIcon />
        </span>
        The demo needs no sign-up and is removed after a day.
      </p>
    </section>
  );
}
