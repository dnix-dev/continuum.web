import type { TrendingTitle } from "@/lib/landingData";
import { showcaseOrder } from "@/lib/showcaseOrder";
import { Showcase } from "./Showcase";
import { StartButtons } from "./StartButtons";

export function Hero({ trending }: { trending: TrendingTitle[] }) {
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <h1 className="text-display font-semibold tracking-tight text-balance lg:text-display-lg">
        Tired of forgetting where you left off?
      </h1>
      <p className="text-body text-secondary">
        Which episode, which chapter, or did you already finish that movie?
        Continuum keeps your place. It&apos;s a tracker, not a streaming site.
      </p>
      <div className="my-1">
        <StartButtons />
      </div>
      {trending.length > 0 && (
        <>
          {/* For keyboards: past the slider's many stops, to the form. */}
          <a
            href="#sign-in"
            className="sr-only rounded-md bg-raised font-medium shadow-lg focus:not-sr-only focus:self-start focus:px-4 focus:py-3"
          >
            Skip the examples
          </a>
          <Showcase titles={showcaseOrder(trending)} />
        </>
      )}
    </div>
  );
}
