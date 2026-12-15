"use client";

import { DemoButton } from "@/components/auth/DemoButton";
import { openAuth } from "@/components/auth/openAuth";
import { Button } from "@/components/ui/Button";
import { ArrowRightIcon, ClockIcon } from "@/components/ui/icons";
import { Reveal } from "./Reveal";

const BUTTON =
  "h-12 w-full rounded-md px-[26px] text-[15px] font-semibold focus-visible:shadow-[0_0_0_3px_var(--ring)] focus-visible:outline-none active:scale-[0.98] motion-reduce:active:scale-100 min-[720px]:w-auto";

/** The same two ways in, for readers who scrolled to the end. */
export function ClosingCta() {
  return (
    <Reveal as="div" className="mx-auto w-full max-w-[1160px]">
      <section
        aria-labelledby="closing"
        className="mx-auto w-full max-w-[1160px] rounded-[24px] bg-(image:--cta-bg) px-[18px] py-9 text-center shadow-[inset_0_0_0_1px_var(--bord)] min-[720px]:px-8 min-[720px]:py-14"
      >
        <h2
          id="closing"
          className="text-[20px] leading-tight font-bold tracking-[-0.02em] text-balance min-[720px]:text-[23px] min-[1100px]:text-[26px]"
        >
          Ready to keep your place?
        </h2>
        <p className="mx-auto mt-3 mb-[26px] max-w-[460px] text-[16px] leading-[1.6] text-secondary">
          Add what you&apos;re watching or reading now, and it&apos;s easy to
          pick up later. Continuum is free.
        </p>
        <div className="flex flex-col items-stretch justify-center gap-3 min-[720px]:flex-row min-[720px]:items-start">
          <DemoButton
            className={`${BUTTON} shadow-(--shadow-cta-glow) [&_svg]:size-[18px]`}
            trailing={<ArrowRightIcon />}
          />
          <Button
            variant="soft"
            className={`${BUTTON} bg-surface shadow-[inset_0_0_0_1px_var(--bord)] hover:bg-(--soft)`}
            onClick={() => openAuth("sign-up")}
          >
            Create account
          </Button>
        </div>
        <p className="mt-[22px] inline-flex min-h-[30px] items-center gap-2 rounded-full bg-[color-mix(in_srgb,var(--surface)_70%,transparent)] px-3.5 py-1 text-[12.5px] font-medium text-secondary shadow-[inset_0_0_0_1px_var(--bord)]">
          <span
            aria-hidden="true"
            className="shrink-0 text-accent [&_svg]:size-3.5"
          >
            <ClockIcon />
          </span>
          The demo needs no sign-up and is removed after about 12 hours.
        </p>
      </section>
    </Reveal>
  );
}
