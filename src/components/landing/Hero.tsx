import type { TrendingTitle } from "@/lib/landingData";
import { Showcase } from "./Showcase";

export function Hero({ trending }: { trending: TrendingTitle[] }) {
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <h1 className="text-large-title font-semibold text-balance">
        Tired of forgetting where you left off?
      </h1>
      <p className="text-body text-secondary">
        Which episode, which chapter, or did you already finish that movie?
        Continuum remembers, so you can stop scrubbing to find your place.
      </p>
      <p className="rounded-md border border-border bg-surface px-4 py-3 text-caption text-secondary">
        <strong className="font-semibold text-primary">
          Not a streaming website.
        </strong>{" "}
        Continuum only tracks your progress. You can&apos;t watch or read
        anything here.
      </p>
      {trending.length > 0 && <Showcase titles={trending} />}
    </div>
  );
}
