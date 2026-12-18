"use client";

import { useSyncExternalStore } from "react";
import { StarIcon } from "@/components/ui/icons";
import { forgetRate, wantsToRate, watchRate } from "@/lib/rateIntent";

/** Says why the form came up, after Rate was pressed. */
export function RateNotice() {
  const shown = useSyncExternalStore(watchRate, wantsToRate, () => false);
  if (!shown) return null;
  return (
    <p
      role="status"
      className="flex items-center gap-2.5 rounded-md bg-(--soft) py-1 pr-1 pl-3 text-caption font-semibold text-(--accent-strong) shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-4"
    >
      <span aria-hidden="true" className="flex">
        <StarIcon />
      </span>
      <span className="min-w-0 flex-1">Sign in to rate Continuum</span>
      <button
        type="button"
        onClick={forgetRate}
        className="h-11 shrink-0 cursor-pointer rounded-md px-3 text-secondary outline-none hover:text-primary focus-visible:shadow-[0_0_0_3px_var(--ring)]"
      >
        Not now
      </button>
    </p>
  );
}
