import type { TrendingTitle } from "@/lib/landingData";
import { canDrawDashboard } from "@/lib/exampleLibrary";
import { LibraryIcon } from "@/components/ui/icons";
import { Eyebrow } from "./Eyebrow";
import { Reveal } from "./Reveal";
import { LazyAppPreview } from "./LazyAppPreview";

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
    <Reveal as="div" className="mx-auto w-full max-w-[1160px]">
      <section aria-labelledby="app-picture" className="w-full">
        <div className="text-center">
          <Eyebrow icon={<LibraryIcon />}>All your media</Eyebrow>
          <h2
            id="app-picture"
            className="mx-auto mt-4 mb-2.5 max-w-[720px] text-[23px] leading-[1.15] font-bold tracking-[-0.02em] text-balance min-[720px]:text-[26px] min-[1100px]:text-[30px]"
          >
            Every show, film and chapter, in one place
          </h2>
          <p className="mx-auto max-w-[520px] text-[15.5px] leading-[1.55] text-secondary">
            Series, movies, anime, manga and novels live in a single library, so
            you always know what&apos;s next.
          </p>
        </div>
        <div className="mt-6 flex justify-center min-[720px]:mt-8">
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
    </Reveal>
  );
}
