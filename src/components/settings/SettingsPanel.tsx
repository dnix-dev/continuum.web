import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * A Settings card led by an icon: tile, title and words, with room for a
 * control. It lays itself out by its own width: under 500px the words sit full
 * width below the tile and title.
 */
export function SettingsPanel({
  id,
  icon,
  title,
  children,
  aside,
  asideClassName,
}: {
  /** The title's id, which names the section (and anything in it). */
  id: string;
  icon: ReactNode;
  title: string;
  children: ReactNode;
  aside?: ReactNode;
  /** Where the control goes in the grid at each width. */
  asideClassName?: string;
}) {
  return (
    <section
      aria-labelledby={id}
      data-tour={`settings-${id}`}
      className="@container"
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] content-start gap-x-4 rounded-lg border border-border bg-surface p-[18px] @min-[500px]:p-5 @min-[860px]:px-6 @min-[860px]:py-[22px]">
        <span
          aria-hidden="true"
          className="col-start-1 row-start-1 flex size-9 items-center justify-center self-start rounded-[11px] bg-(--soft) text-accent shadow-[inset_0_0_0_1px_var(--bord)] @min-[500px]:row-span-2 @min-[500px]:size-12 @min-[500px]:rounded-[14px] [&_svg]:size-[18px] [&_svg]:stroke-2 @min-[500px]:[&_svg]:size-6"
        >
          {icon}
        </span>
        <h2
          id={id}
          className="col-start-2 row-start-1 self-center text-body font-bold text-primary max-lg:text-[15px] @min-[500px]:self-start"
        >
          {title}
        </h2>
        <div className="col-span-3 row-start-2 mt-3 min-w-0 @min-[500px]:col-span-1 @min-[500px]:col-start-2 @min-[500px]:mt-1">
          {children}
        </div>
        {aside && <div className={asideClassName}>{aside}</div>}
      </div>
    </section>
  );
}

/** The sentence under a panel's title. */
export function PanelText({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <p
      className={cn(
        "max-w-[640px] text-[14.5px] leading-[1.55] text-secondary",
        className,
      )}
    >
      {children}
    </p>
  );
}
