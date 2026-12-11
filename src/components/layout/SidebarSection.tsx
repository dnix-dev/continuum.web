"use client";

import { useId, type ReactNode } from "react";
import { ChevronDownIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { useSidebarSections } from "./useSidebarSections";
import { Marquee } from "@/components/ui/Marquee";

/**
 * A titled group in the sidebar (Recently updated, Newly added). The title is a
 * button that folds the group, remembered between visits, and "See all" goes to
 * the full list. Small caps, so it reads as a label and not as a page.
 */
export function SidebarSection({
  name,
  label,
  onSeeAll,
  children,
}: {
  /** Names it for the remembered fold. */
  name: string;
  label: string;
  onSeeAll?: () => void;
  children: ReactNode;
}) {
  const { isOpen, toggle } = useSidebarSections();
  const open = isOpen(name);
  const id = useId();

  return (
    <section aria-labelledby={`${id}-title`}>
      <div className="mt-2.5 flex h-[30px] items-center gap-1.5 px-1.5">
        <button
          type="button"
          id={`${id}-title`}
          aria-expanded={open}
          aria-controls={`${id}-rows`}
          onClick={() => toggle(name)}
          className="flex min-w-0 flex-1 items-center gap-1.5 rounded-sm text-left text-[0.71875rem] font-bold tracking-[0.07em] text-muted uppercase outline-none focus-visible:shadow-(--shadow-add-focus)"
        >
          <span
            aria-hidden="true"
            className={cn(
              "transition-transform duration-150 motion-reduce:transition-none [&_svg]:size-3.5",
              !open && "-rotate-90",
            )}
          >
            <ChevronDownIcon />
          </span>
          <span className="min-w-0">
            <Marquee>{label}</Marquee>
          </span>
        </button>
        {onSeeAll && (
          <button
            type="button"
            onClick={onSeeAll}
            className="rounded-sm px-1 text-[0.75rem] font-semibold text-accent-hover outline-none hover:underline focus-visible:shadow-(--shadow-add-focus)"
          >
            See all
          </button>
        )}
      </div>
      <div id={`${id}-rows`} hidden={!open}>
        {children}
      </div>
    </section>
  );
}
