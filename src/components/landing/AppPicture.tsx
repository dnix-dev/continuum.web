import type { TrendingTitle } from "@/lib/landingData";
import { canDrawDashboard } from "@/lib/exampleLibrary";
import { LazyAppPreview } from "./LazyAppPreview";
import { SectionHeading } from "./SectionHeading";

const SHOTS = [
  { mode: "light", hide: "[[data-mode=dark]_&]:hidden" },
  { mode: "dark", hide: "[[data-mode=light]_&]:hidden" },
];

/**
 * The app itself. Drawn live from the example titles when there are enough, so
 * it follows the accent colour; otherwise (the sources are down) the saved
 * screenshots, in the reader's own light or dark.
 */
export function AppPicture({ titles }: { titles: TrendingTitle[] }) {
  const live = canDrawDashboard(titles);
  return (
    <section
      aria-labelledby="app-picture"
      className="mx-auto w-full max-w-[1160px]"
    >
      <SectionHeading id="app-picture">
        One library for what you watch and read
      </SectionHeading>
      <div className="mt-10 flex justify-center">
        {live ? (
          <LazyAppPreview titles={titles} />
        ) : (
          SHOTS.map(({ mode, hide }) => (
            // A hidden one is never downloaded, being lazy.
            <picture key={mode} className={hide}>
              <source
                media="(min-width: 640px)"
                srcSet={`/screens/dashboard-${mode}.jpg`}
                width={1280}
                height={800}
              />
              {/* Our own screenshot, already sized and compressed. */}
              <img
                src={`/screens/phone-${mode}.jpg`}
                alt="The Continuum dashboard: each title with what you last watched or read and where to continue."
                width={390}
                height={780}
                loading="lazy"
                className="h-auto w-full max-w-xs rounded-lg border border-border shadow-card sm:max-w-4xl"
              />
            </picture>
          ))
        )}
      </div>
    </section>
  );
}
