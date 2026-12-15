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
      className="flex h-9 shrink-0 items-center justify-center gap-1 rounded-[12px] bg-hover pr-3.5 pl-2.5 text-[13.5px] font-semibold text-primary outline-none hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[1025px]:h-12 min-[1025px]:gap-1.5 min-[1025px]:rounded-md min-[1025px]:pr-[22px] min-[1025px]:pl-4 [&_svg]:size-4"
    >
      <ChevronLeftIcon />
      Back
    </button>
  );
}
