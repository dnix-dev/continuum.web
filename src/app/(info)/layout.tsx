import type { ReactNode } from "react";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { LandingTopBar } from "@/components/landing/LandingTopBar";
import { SkipLink } from "@/components/ui/SkipLink";

/** About, FAQ, Privacy and Terms: public, with the landing page's bar and footer. */
export default function InfoLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <LandingTopBar />
      <div className="flex w-full flex-1 flex-col px-4 lg:px-8 xl:px-16 2xl:px-24">
        <main
          id="content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1160px] flex-1 py-8 outline-hidden lg:py-16"
        >
          {children}
        </main>
      </div>
      <div className="w-full px-4 lg:px-8 xl:px-16 2xl:px-24">
        <div className="mx-auto w-full max-w-[1160px]">
          <LandingFooter />
        </div>
      </div>
    </div>
  );
}
