import { Logo } from "@/components/brand/logo";
import { DonateButton, DONATE_URL } from "@/components/ui/DonateButton";
import { FooterLinks } from "./FooterLinks";

const CREDIT_LINK =
  "rounded-sm text-secondary underline decoration-muted/50 underline-offset-[3px] outline-none hover:text-accent focus-visible:shadow-[0_0_0_3px_var(--ring)]";

const HEADING =
  "text-[11.5px] font-bold tracking-[0.09em] text-muted uppercase";

/** The page's foot: what Continuum is, where to go, who to credit, and a way to help. */
export function LandingFooter() {
  return (
    // The extra room under it is for the back-to-top arrow, until the page is
    // wide enough for the arrow to sit beside it.
    <footer className="mx-auto mt-8 w-full max-w-[1160px] border-t border-border px-[18px] pt-7 pb-[calc(4.5rem+env(safe-area-inset-bottom))] sm:px-7 sm:pt-8 lg:px-12 lg:pt-10 xl:pb-7">
      <div className="grid gap-[26px] pb-8 sm:grid-cols-2 sm:gap-x-12 sm:gap-y-8 lg:grid-cols-[1.3fr_0.8fr_1.1fr] lg:gap-12">
        <div>
          <Logo className="[&>svg]:size-[34px]" />
          <p className="mt-3 max-w-[380px] text-[14.5px] leading-[1.65] text-secondary">
            Continuum is a progress tracker, not a streaming or reading service.
            It doesn&apos;t host, stream or link to any shows, movies, comics or
            books.
          </p>
        </div>

        <nav aria-label="Help and info">
          <h2 className={HEADING}>Help &amp; info</h2>
          <FooterLinks />
        </nav>

        <div className="sm:col-span-2 lg:col-span-1">
          <h2 className={HEADING}>Credits</h2>
          <p className="mt-3 text-[13px] leading-[1.7] text-muted">
            This product uses TMDB and the TMDB APIs but is not endorsed,
            certified, or otherwise approved by TMDB. TV data also from{" "}
            <a
              href="https://www.tvmaze.com/"
              target="_blank"
              rel="noopener noreferrer"
              className={CREDIT_LINK}
            >
              TVmaze
            </a>{" "}
            (CC BY-SA). Comics and novels from{" "}
            <a
              href="https://www.mangaupdates.com/"
              target="_blank"
              rel="noopener noreferrer"
              className={CREDIT_LINK}
            >
              MangaUpdates
            </a>
            .
          </p>
        </div>
      </div>

      {/* On a phone the way to help comes first, and the year under it. */}
      <div className="flex flex-col-reverse gap-4 border-t border-border pt-5 text-[13px] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <p className="text-center text-muted">
          © {new Date().getFullYear()} Continuum
        </p>
        {DONATE_URL && (
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3.5">
            <span className="text-secondary">Free to use. Enjoying it?</span>
            <DonateButton />
          </div>
        )}
      </div>
    </footer>
  );
}
