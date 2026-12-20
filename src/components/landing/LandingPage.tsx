"use client";

import { useRouter } from "next/navigation";
import { useEffect, type CSSProperties } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { SkipLink } from "@/components/ui/SkipLink";
import { useAuth } from "@/context/AuthProvider";
import type { LandingData } from "@/lib/landingData";
import { showcaseOrder } from "@/lib/showcaseOrder";
import { AppPicture } from "./AppPicture";
import { ClosingCta } from "./ClosingCta";
import { Hero } from "./Hero";
import { HowItWorks } from "./HowItWorks";
import { KeepYourPlace } from "./KeepYourPlace";
import { LandingFooter } from "./LandingFooter";
import { LandingTopBar } from "./LandingTopBar";
import { OrganiseShare } from "./OrganiseShare";
import { PainPoints } from "./PainPoints";
import { WaveBackground } from "./WaveBackground";

export function LandingPage({
  data,
  google,
}: {
  data: LandingData;
  /** Whether Google sign-in is set up. */
  google: boolean;
}) {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) router.replace("/app");
  }, [user, router]);

  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <main
        id="content"
        tabIndex={-1}
        // The waves are wider than the page, so the edges are trimmed here.
        className="flex w-full flex-1 flex-col overflow-x-clip outline-hidden"
      >
        {/* The banner: the top bar and the first screen, on the waves. The bar
            scrolls away with it. Below it, a column on phones, two columns
            from 1024px (words and slider on the left, the form on the right)
            and three from 1280px, with the slider in the exact middle. */}
        <section
          aria-label="Introduction"
          className="relative isolate flex min-h-svh flex-col"
        >
          <WaveBackground className="-z-10" />
          <LandingTopBar />
          <div className="relative z-10 flex flex-1 [transform:translateZ(0)] flex-col justify-center gap-10 px-4 pt-12 pb-24 max-sm:pt-[22px] min-[1440px]:gap-x-24 lg:grid lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center lg:gap-x-10 lg:px-8 lg:pt-12 lg:pb-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(23rem,1fr)] xl:gap-x-12 xl:px-16 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_minmax(23rem,1fr)] 2xl:gap-x-24 2xl:px-24">
            <Hero trending={data.trending} />
            <div
              style={{ "--i": 4 } as CSSProperties}
              className="landing-rise mx-auto w-full max-w-md lg:col-start-2 lg:row-start-1 lg:max-w-none xl:col-start-3 xl:max-w-md xl:justify-self-end"
            >
              <AuthCard google={google} />
            </div>
          </div>
        </section>
        <PainPoints
          covers={data.covers}
          series={data.series}
          films={data.films}
          reader={data.reader}
        />
        {/* Everything after it. */}
        <div className="flex flex-col gap-20 px-4 pt-20 pb-8 lg:gap-24 lg:px-8 lg:pt-24 lg:pb-16 xl:px-16 2xl:px-24">
          <AppPicture titles={showcaseOrder(data.trending)} />
          <OrganiseShare collection={data.collection} titles={data.trending} />
          <KeepYourPlace
            covers={data.covers}
            removed={data.removed}
            reader={data.reader}
          />
          {/* The banner follows the steps closely. */}
          <div className="flex flex-col gap-10">
            <HowItWorks />
            <ClosingCta />
          </div>
        </div>
      </main>
      <div className="w-full px-4 lg:px-8 xl:px-16 2xl:px-24">
        {/* The width of the sections above it. */}
        <div className="mx-auto w-full max-w-[1160px]">
          <LandingFooter />
        </div>
      </div>
    </div>
  );
}
