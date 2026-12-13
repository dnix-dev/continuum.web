import type { CSSProperties } from "react";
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
        <h1
          style={{ "--i": 0 } as CSSProperties}
          className="landing-rise text-display-fluid font-semibold tracking-tight text-pretty max-sm:text-[22px] xl:text-balance"
        >
          Tired of forgetting where you left off?
        </h1>
        <p
          style={{ "--i": 1 } as CSSProperties}
          className="landing-rise text-body text-pretty text-secondary xl:text-balance"
        >
          Which episode, which chapter, or did you already finish that movie?
          Continuum keeps your place. It&apos;s a tracker, not a streaming site.
        </p>
        <div style={{ "--i": 2 } as CSSProperties} className="landing-rise">
          <FeatureRow />
        </div>
      </div>
      {trending.length > 0 && (
        <div
          style={{ "--i": 3 } as CSSProperties}
          className="landing-rise flex w-full max-w-md min-w-0 flex-col gap-4 max-lg:mx-auto lg:max-w-none xl:col-start-2 xl:row-start-1 xl:mx-auto"
        >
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
