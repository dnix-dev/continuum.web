import type { ReactNode } from "react";
import { StarIcon } from "@/components/ui/icons";

/** The star tile, the title and a line under it; room on the right. */
export function RatingHeader({
  subtitle,
  aside,
}: {
  subtitle: string;
  /** Something at the right, such as a chip. */
  aside?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3.5">
      <span
        aria-hidden="true"
        className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-(--soft) text-accent shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-[22px]"
      >
        <StarIcon />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="text-[16px] leading-6 font-bold text-primary">
          Rate Continuum
        </h2>
        <p className="text-[13.5px] leading-5 text-muted">{subtitle}</p>
      </div>
      {aside}
    </div>
  );
}

/** The quiet tinted button: Edit rating. */
export const TINT =
  "inline-flex h-12 w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-(--soft) px-4 text-[15px] font-semibold whitespace-nowrap text-(--accent-strong) shadow-[inset_0_0_0_1px_var(--bord)] outline-none hover:bg-(--bord) focus-visible:shadow-[inset_0_0_0_1px_var(--bord),0_0_0_3px_var(--ring)] sm:h-10 sm:w-auto sm:text-[14px]";
