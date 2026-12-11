import type { TrendingTitle } from "@/lib/landingData";
import { showcaseOrder } from "@/lib/showcaseOrder";
import { Showcase } from "./Showcase";
import { FeatureRow } from "./FeatureRow";

export function Hero({ trending }: { trending: TrendingTitle[] }) {
  return (
    // From 1280px this wrapper steps aside, so the words and the slider become
    // separate columns of the page's grid.
    <div className="flex w-full min-w-0 flex-col gap-8 lg:col-start-1 lg:gap-12 xl:contents">
      <div className="flex min-w-0 flex-col gap-5 max-lg:text-center xl:col-start-1 xl:row-start-1">
        <h1 className="text-display-fluid font-semibold tracking-tight text-pretty max-sm:text-[22px] xl:text-balance">
          Tired of forgetting where you left off?
        </h1>
        <p className="text-body text-pretty text-secondary xl:text-balance">
          {/* The question, then the answer: each starts a new line. */}
          <span className="block">
            Which episode, which chapter, or did you already finish that movie?
          </span>
          <span className="block">
            Continuum keeps your place. It&apos;s a tracker, not a streaming
            site.
          </span>
        </p>
        <div className="mt-3 lg:mt-5">
          <FeatureRow />
        </div>
      </div>
      {trending.length > 0 && (
        <div className="mx-auto flex w-full max-w-md min-w-0 flex-col gap-4 lg:max-w-none xl:col-start-2 xl:row-start-1">
          {/* For keyboards: past the slider's many stops, to the form. */}
          <a
            href="#sign-in"
            className="sr-only rounded-md bg-raised font-medium shadow-lg focus:not-sr-only focus:self-start focus:px-4 focus:py-3"
          >
            Skip the examples
          </a>
          <Showcase titles={showcaseOrder(trending)} />
        </div>
      )}
    </div>
  );
}
