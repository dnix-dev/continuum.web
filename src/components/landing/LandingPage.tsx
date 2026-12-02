"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { SkipLink } from "@/components/ui/SkipLink";
import { useAuth } from "@/context/AuthProvider";
import type { LandingData } from "@/lib/landingData";
import { AppPicture } from "./AppPicture";
import { ClosingCta } from "./ClosingCta";
import { Hero } from "./Hero";
import { HowItWorks } from "./HowItWorks";
import { KeepYourPlace } from "./KeepYourPlace";
import { LandingFooter } from "./LandingFooter";
import { LandingTopBar } from "./LandingTopBar";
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
      <LandingTopBar />
      <main
        id="content"
        tabIndex={-1}
        // The waves are wider than the page, so the edges are trimmed here.
        className="flex w-full flex-1 flex-col overflow-x-clip outline-hidden"
      >
        {/* The banner: the first screen, under the top bar and no more. It is
            a column on phones, two columns from 1024px (words and slider on
            the left, the form on the right) and three from 1280px, with the
            slider in the exact middle of the page. */}
        <section
          aria-label="Introduction"
          className="relative isolate flex min-h-[calc(100svh-var(--landing-bar))] flex-col justify-center gap-10 px-4 py-6 lg:grid lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center lg:gap-x-10 lg:px-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)_minmax(0,1fr)] xl:px-16 2xl:px-24"
        >
          <WaveBackground className="-z-10" />
          <Hero trending={data.trending} />
          <div className="mx-auto w-full max-w-md lg:col-start-2 lg:row-start-1 lg:max-w-none xl:col-start-3 xl:max-w-sm xl:justify-self-end">
            <AuthCard google={google} />
          </div>
        </section>
        {/* Everything after the banner. */}
        <div className="flex flex-col gap-20 px-4 pt-20 pb-8 lg:gap-32 lg:px-8 lg:pb-16 xl:px-16 2xl:px-24">
          <PainPoints data={data} />
          <AppPicture />
          <KeepYourPlace />
          <HowItWorks />
          <ClosingCta />
        </div>
      </main>
      <div className="w-full px-4 lg:px-8 xl:px-16 2xl:px-24">
        <LandingFooter />
      </div>
    </div>
  );
}
