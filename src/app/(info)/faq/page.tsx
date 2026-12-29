import type { Metadata } from "next";
import { FaqBrowser } from "@/components/faq/FaqBrowser";
import { FaqSupport } from "@/components/faq/FaqSupport";
import { pageMeta } from "@/lib/pageMeta";

const DESCRIPTION =
  "Answers about saving titles for later, sharing lists, progress, the demo and backups.";

export const metadata: Metadata = pageMeta({
  title: "FAQ · Continuum",
  description: DESCRIPTION,
  path: "/faq",
});

export default function Faq() {
  return (
    <article className="mx-auto w-full max-w-[780px]">
      <header>
        <h1 className="text-[26px] leading-[1.15] font-extrabold tracking-[-0.02em] sm:text-[34px]">
          Frequently asked questions
        </h1>
        <p className="mt-2 text-[14.5px] leading-normal text-secondary sm:text-[15.5px]">
          {DESCRIPTION}
        </p>
      </header>
      <FaqBrowser />
      <FaqSupport />
    </article>
  );
}
