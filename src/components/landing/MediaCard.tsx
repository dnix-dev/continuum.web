import type { ReactNode } from "react";
import { Poster } from "@/components/media/Poster";
import { DemoCard } from "./DemoCard";

/**
 * A title with its cover on the left: name, how far you are, a bold
 * "continue from" callout with a Next button (drawn only, not clickable), then a checklist beneath.
 * Used for both the episode and the chapter examples.
 */
export function MediaCard({
  id,
  title,
  meta,
  posterUrl,
  resumeLabel,
  resumeValue,
  children,
}: {
  id: string;
  title: string;
  meta: string;
  posterUrl?: string;
  resumeLabel: string;
  resumeValue: string;
  /** The checklist. */
  children: ReactNode;
}) {
  return (
    <DemoCard label={`${title}, ${meta}`}>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 sm:grid-rows-[auto_1fr]">
        <Poster
          id={id}
          title={title}
          src={posterUrl}
          eager
          className="aspect-auto h-auto min-h-36 w-24 self-stretch rounded-md sm:row-span-2 sm:w-[132px]"
        />
        <div className="min-w-0">
          <p className="text-title font-semibold tracking-tight text-balance">
            {title}
          </p>
          <p className="text-caption text-muted">{meta}</p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-md bg-accent px-3 py-2.5 text-on-accent">
            <div className="min-w-0">
              <p className="text-[11px] tracking-wide uppercase opacity-90">
                {resumeLabel}
              </p>
              <p className="text-[15px] font-bold">{resumeValue}</p>
            </div>
            {/* A picture of the app's button, not a control: this is only a demo. */}
            <span
              aria-hidden="true"
              className="pointer-events-none rounded-full bg-on-accent px-3.5 py-1.5 text-caption font-semibold text-accent select-none"
            >
              Next
            </span>
          </div>
        </div>
        <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2">
          {children}
        </div>
      </div>
    </DemoCard>
  );
}
