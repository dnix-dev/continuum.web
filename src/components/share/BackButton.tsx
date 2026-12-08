"use client";

import { ChevronLeftIcon } from "@/components/ui/icons";
import { viewToHash } from "@/lib/viewUrl";

/** To the page they came from; opened straight from a link, to the Add page. */
function goBack() {
  if (window.history.length > 1) window.history.back();
  else window.location.assign(`/app${viewToHash({ name: "search" })}`);
}

export function BackButton() {
  return (
    <button
      type="button"
      onClick={goBack}
      className="max-[1024px]:!h-10 max-[1024px]:rounded-[12px] max-[1024px]:text-[13.5px] max-[1024px]:[&_svg]:size-4 flex h-[50px] shrink-0 items-center justify-center gap-1.5 rounded-[14px] bg-hover px-4 text-[15px] font-semibold text-primary outline-none hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:h-12 [&_svg]:size-[18px]"
    >
      <ChevronLeftIcon />
      Back
    </button>
  );
}
