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
        // A column on phones, where the form follows the examples; from 1024px
        // it sits beside the headline.
        className="flex w-full flex-1 flex-col gap-20 overflow-x-clip px-4 pb-8 outline-hidden lg:grid lg:grid-cols-[minmax(0,1fr)_26rem] lg:content-start lg:items-center lg:gap-x-16 lg:gap-y-32 lg:px-[max(2rem,calc((100%-72rem)/2+2rem))] lg:pb-16"
      >
        {/* The first screen: everything under the top bar, and no more. It
            grows only if a very short screen can't hold it. */}
        {/* From 1024px the waves sit behind the headline and the form. */}
        <div className="relative hidden lg:col-span-2 lg:col-start-1 lg:row-start-1 lg:block lg:self-stretch">
          <WaveBackground />
        </div>
        {/* On phones the banner is just this block, so it carries the waves. */}
        <div className="relative isolate mx-auto flex min-h-[calc(100svh-var(--landing-bar))] w-full max-w-md flex-col justify-center py-4 lg:col-start-1 lg:row-start-1 lg:max-w-none">
          <WaveBackground className="-z-10 lg:hidden" />
          <Hero trending={data.trending} />
        </div>
        <div className="relative order-2 mx-auto w-full max-w-md lg:order-none lg:col-start-2 lg:row-start-1">
          <AuthCard google={google} />
        </div>
        <div className="order-1 lg:order-none lg:col-span-2">
          <PainPoints data={data} />
        </div>
        <div className="order-3 flex flex-col gap-20 lg:order-none lg:col-span-2 lg:gap-32">
          <AppPicture />
          <KeepYourPlace />
          <HowItWorks />
          <ClosingCta />
        </div>
      </main>
      <div className="mx-auto w-full max-w-6xl px-4 lg:px-8">
        <LandingFooter />
      </div>
    </div>
  );
}
