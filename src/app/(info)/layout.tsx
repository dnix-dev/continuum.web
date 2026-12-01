import type { ReactNode } from "react";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { LandingTopBar } from "@/components/landing/LandingTopBar";
import { SkipLink } from "@/components/ui/SkipLink";

/** About, Privacy and Terms: public, with the landing page's bar and footer. */
export default function InfoLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <LandingTopBar />
      <main
        id="content"
        tabIndex={-1}
        className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 outline-hidden lg:py-16"
      >
        {children}
      </main>
      <div className="mx-auto w-full max-w-6xl px-4 lg:px-8">
        <LandingFooter />
      </div>
    </div>
  );
}
