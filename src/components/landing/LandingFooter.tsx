import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { DonateButton, DONATE_URL } from "@/components/ui/DonateButton";
import { StarIcon } from "@/components/ui/icons";
import { FooterCredits } from "./FooterCredits";
import { FooterLinks } from "./FooterLinks";

const HEADING =
  "text-[11.5px] font-bold tracking-[0.09em] text-muted uppercase";

/** Rate and Support are a pair: equal on a phone, side by side from 640px. */
const ACTION =
  "h-12 flex-1 rounded-[12px] px-4 text-[15px] font-semibold sm:h-10 sm:flex-none sm:text-[14px] [&_svg]:size-4";

/** The page's foot: what Continuum is, where to go, who to credit, and a way to help. */
export function LandingFooter() {
  return (
    // The extra room under it is for the back-to-top arrow, until the page is
    // wide enough for the arrow to sit beside it.
    <footer className="mt-8 w-full border-t border-border pt-7 pb-[calc(4.5rem+env(safe-area-inset-bottom))] sm:pt-9 2xl:pb-0">
      <div className="grid gap-[22px] pb-[22px] min-[56.25rem]:grid-cols-[1.25fr_1fr_1.25fr] min-[56.25rem]:gap-14 sm:grid-cols-2 sm:gap-x-12 sm:gap-y-8 sm:pb-[34px]">
        <div>
          <Logo className="[&>svg]:size-[34px]" />
          <p className="mt-3.5 max-w-[360px] text-[14px] leading-[1.7] text-secondary">
            Continuum is a progress tracker, not a streaming or reading service.
            It doesn&apos;t host, stream or link to any shows, movies, comics or
            books.
          </p>
        </div>

        <nav aria-label="Help and info">
          <h2 className={HEADING}>Help &amp; info</h2>
          <FooterLinks />
        </nav>

        <div className="min-[56.25rem]:col-span-1 sm:col-span-2">
          <FooterCredits headingClassName={HEADING} />
        </div>
      </div>

      {/* On a phone the way to help comes first, and the year under it. */}
      <div className="flex flex-col-reverse gap-4 min-[56.25rem]:min-h-[84px] min-[56.25rem]:flex-row min-[56.25rem]:items-center min-[56.25rem]:justify-between min-[56.25rem]:pt-0 sm:border-t sm:border-border sm:pt-5">
        <p className="text-[12.5px] text-muted max-sm:text-center sm:text-[13px]">
          © {new Date().getFullYear()} Continuum
        </p>
        <div className="flex flex-col gap-3 max-sm:rounded-[20px] max-sm:bg-surface max-sm:p-4 max-sm:shadow-[inset_0_0_0_1px_var(--border)] sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
          <p className="text-[14.5px] font-semibold text-primary sm:text-[14px] sm:font-normal sm:text-secondary">
            Free to use. Enjoying it?
          </p>
          <div className="flex gap-2.5 sm:gap-3.5">
            {/* Settings, where the rating card is. Someone not signed in is
                sent to sign in first. */}
            <Link
              href="/app#/settings"
              aria-label="Rate Continuum"
              className={`${ACTION} inline-flex items-center justify-center gap-2 bg-(--soft) whitespace-nowrap text-(--accent-strong) shadow-[inset_0_0_0_1px_var(--bord)] outline-none hover:bg-[color-mix(in_srgb,var(--accent)_16%,var(--surface))] focus-visible:shadow-[0_0_0_3px_var(--ring)]`}
            >
              <span aria-hidden="true" className="flex">
                <StarIcon />
              </span>
              <span>
                Rate<span className="max-sm:hidden"> Continuum</span>
              </span>
            </Link>
            {DONATE_URL && <DonateButton className={ACTION} short />}
          </div>
        </div>
      </div>
    </footer>
  );
}
