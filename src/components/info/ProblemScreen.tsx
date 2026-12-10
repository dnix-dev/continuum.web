import type { ReactNode } from "react";
import { Wordmark } from "@/components/brand/logo";
import { LogoMark } from "@/components/brand/logo-mark";

/** A whole page for when there's nothing else to show: missing or broken. */
export function ProblemScreen({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  /** What can be done about it. */
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-8">
      <div className="flex w-full max-w-xl flex-col items-center gap-3 rounded-lg bg-surface px-6 py-14 text-center shadow-sm sm:px-10">
        {/* The logo, not a link: the button below goes home with a full load. */}
        <div className="mb-2 flex items-center gap-2.5">
          <LogoMark size={40} />
          <Wordmark size="lg" />
        </div>
        <h1 className="text-[18px] leading-7 font-semibold">{title}</h1>
        <p className="text-secondary">{description}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          {children}
        </div>
      </div>
    </main>
  );
}
