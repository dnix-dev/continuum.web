"use client";

import { useState } from "react";
import { ChevronDownIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

const LINK =
  "rounded-sm text-secondary underline decoration-muted/50 underline-offset-[3px] outline-none hover:text-accent focus-visible:shadow-[0_0_0_3px_var(--ring)]";

/** Who the data comes from. On a phone it is closed until asked for. */
export function FooterCredits({
  headingClassName,
}: {
  headingClassName: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="max-sm:rounded-[14px] max-sm:bg-surface max-sm:shadow-[inset_0_0_0_1px_var(--border)]">
      <h2 className={cn(headingClassName, "max-sm:hidden")}>Credits</h2>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="footer-credits"
        onClick={() => setOpen(!open)}
        className="flex h-12 w-full cursor-pointer items-center justify-between rounded-[14px] px-3.5 text-[13.5px] font-bold text-primary outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] sm:hidden"
      >
        Credits
        <span
          aria-hidden="true"
          className={cn(
            "flex text-muted transition-transform duration-150 motion-reduce:transition-none [&_svg]:size-[18px]",
            open && "rotate-180",
          )}
        >
          <ChevronDownIcon />
        </span>
      </button>
      <p
        id="footer-credits"
        className={cn(
          "text-[13px] leading-[1.7] text-muted max-sm:px-3.5 max-sm:pb-3.5 sm:mt-3",
          !open && "max-sm:hidden",
        )}
      >
        This product uses TMDB and the TMDB APIs but is not endorsed, certified,
        or otherwise approved by TMDB. TV data also from{" "}
        <a
          href="https://www.tvmaze.com/"
          target="_blank"
          rel="noopener noreferrer"
          className={LINK}
        >
          TVmaze
        </a>{" "}
        (CC BY-SA). Comics and novels from{" "}
        <a
          href="https://www.mangaupdates.com/"
          target="_blank"
          rel="noopener noreferrer"
          className={LINK}
        >
          MangaUpdates
        </a>
        .
      </p>
    </div>
  );
}
