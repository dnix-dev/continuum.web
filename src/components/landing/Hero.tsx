import type { CSSProperties } from "react";
import { DemoButton } from "@/components/auth/DemoButton";
import { ArrowRightIcon, CheckIcon } from "@/components/ui/icons";
import type { TrendingTitle } from "@/lib/landingData";
import { showcaseOrder } from "@/lib/showcaseOrder";
import { Showcase } from "./Showcase";
import { FeatureRow } from "./FeatureRow";
import { FeatureTiles } from "./FeatureTiles";

export function Hero({ trending }: { trending: TrendingTitle[] }) {
  return (
    // From 1280px this wrapper steps aside, so the words and the slider become
    // separate columns of the page's grid.
    <div className="flex w-full min-w-0 flex-col gap-8 max-sm:gap-[18px] lg:col-start-1 lg:gap-12 xl:contents">
      <div className="flex min-w-0 flex-col gap-5 max-lg:text-center max-sm:gap-3 xl:col-start-1 xl:row-start-1">
        <h1
          style={{ "--i": 0 } as CSSProperties}
          className="landing-rise text-display-fluid font-semibold tracking-tight text-pretty max-sm:text-[27px] max-sm:leading-[1.15] max-sm:font-extrabold max-sm:tracking-[-0.02em] max-sm:text-balance max-[21.24rem]:text-[24px] xl:text-balance"
        >
          Tired of forgetting where you left off?
        </h1>
        <p
          style={{ "--i": 1 } as CSSProperties}
          className="landing-rise text-body text-pretty text-secondary max-sm:text-[15px] max-sm:leading-[1.5] xl:text-balance"
        >
          <span className="sm:hidden">
            Which episode, which chapter, did you finish it? Continuum keeps
            your place. A tracker, not a streaming site.
          </span>
          <span className="max-sm:hidden">
            Which episode, which chapter, or did you already finish that movie?
            Continuum keeps your place. It&apos;s a tracker, not a streaming
            site.
          </span>
        </p>
        {/* Below 1024px the sign-in card, with its own demo button, is a
          scroll away, so there is one up here too. */}
        <div
          style={{ "--i": 2 } as CSSProperties}
          className="landing-rise mx-auto flex w-full max-w-md flex-col gap-1.5 max-sm:mt-2 max-sm:gap-3 lg:hidden"
        >
          <DemoButton
            className="min-h-12 w-full max-sm:h-[54px] max-sm:gap-2 max-sm:rounded-[16px] max-sm:text-[16px] max-sm:font-bold max-sm:shadow-[0_10px_24px_-8px_var(--glow)] max-sm:[&_svg]:size-[18px]"
            trailing={
              <span aria-hidden="true" className="flex sm:hidden">
                <ArrowRightIcon />
              </span>
            }
          />
          <p className="text-caption text-secondary max-sm:hidden">
            No sign-up. A filled sample library.
          </p>
          <ul className="flex flex-wrap justify-center gap-x-3.5 gap-y-1 text-[12.5px] text-muted sm:hidden">
            {["No sign-up", "Filled sample library"].map((note) => (
              <li
                key={note}
                className="flex items-center gap-1.5 [&_svg]:size-3.5 [&_svg]:text-accent"
              >
                <CheckIcon />
                {note}
              </li>
            ))}
          </ul>
        </div>
        <div
          style={{ "--i": 2 } as CSSProperties}
          className="landing-rise max-sm:mt-2"
        >
          <FeatureRow />
          <div className="sm:hidden">
            <FeatureTiles />
          </div>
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
