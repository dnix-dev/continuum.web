"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { SkipLink } from "@/components/ui/SkipLink";
import { useAuth } from "@/context/AuthProvider";
import type { LandingData } from "@/lib/landingData";
import { ClosingCta } from "./ClosingCta";
import { Hero } from "./Hero";
import { HowItWorks } from "./HowItWorks";
import { KeepYourPlace } from "./KeepYourPlace";
import { LandingFooter } from "./LandingFooter";
import { LandingTopBar } from "./LandingTopBar";
import { PainPoints } from "./PainPoints";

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
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-20 px-4 py-8 outline-hidden lg:gap-32 lg:px-8 lg:py-16"
      >
        <div className="mx-auto grid w-full max-w-md gap-8 lg:max-w-none lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center lg:gap-16">
          <Hero trending={data.trending} />
          <AuthCard google={google} />
        </div>
        <PainPoints data={data} />
        <KeepYourPlace />
        <HowItWorks />
        <ClosingCta />
      </main>
      <div className="mx-auto w-full max-w-6xl px-4 lg:px-8">
        <LandingFooter />
      </div>
    </div>
  );
}
