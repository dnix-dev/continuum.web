import { HeartIcon } from "@/components/ui/icons";
import { FooterLinks } from "./FooterLinks";

const LINK_STYLE =
  "rounded-sm underline-offset-4 hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const HEADING =
  "text-[0.75rem] font-bold tracking-[0.08em] text-muted uppercase";

// Set in .env to show the "Support" button; without it the button is left out.
const DONATE_URL = process.env.NEXT_PUBLIC_DONATE_URL;

/** The page's foot: what Continuum is, where to go, who to credit, and a way to help. */
export function LandingFooter() {
  return (
    <footer className="mx-auto mt-8 w-full max-w-[1160px] border-t border-border pt-12 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
      <div className="grid gap-10 md:grid-cols-[5fr_3fr_4fr] md:gap-12">
        <div>
          <div className="flex items-center gap-3">
            {/* The app's own icon, as in the top bar. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/favicon.ico"
              alt=""
              width={30}
              height={30}
              className="size-[30px] rounded-sm"
            />
            <p className="text-[1.125rem] font-bold">Continuum</p>
          </div>
          <p className="mt-4 max-w-[420px] text-[0.875rem] leading-[1.65] text-secondary">
            Continuum is a progress tracker, not a streaming or reading service.
            It doesn&apos;t host, stream or link to any shows, movies, comics or
            books.
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className={HEADING}>Company</h2>
          <FooterLinks />
        </nav>

        <div>
          <h2 className={HEADING}>Credits</h2>
          <p className="mt-3 text-caption leading-[1.7] text-muted">
            This product uses TMDB and the TMDB APIs but is not endorsed,
            certified, or otherwise approved by TMDB. TV data also from{" "}
            <a
              href="https://www.tvmaze.com/"
              target="_blank"
              rel="noopener noreferrer"
              className={`underline ${LINK_STYLE}`}
            >
              TVmaze
            </a>{" "}
            (CC BY-SA). Comics and novels from{" "}
            <a
              href="https://www.mangaupdates.com/"
              target="_blank"
              rel="noopener noreferrer"
              className={`underline ${LINK_STYLE}`}
            >
              MangaUpdates
            </a>
            .
          </p>
        </div>
      </div>

      <div className="mt-10 flex flex-col-reverse items-start gap-4 border-t border-border pt-5 text-caption text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} Continuum</p>
        {DONATE_URL && (
          <div className="flex flex-wrap items-center gap-3.5">
            <span>Free to use. Enjoying it?</span>
            <a
              href={DONATE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-hover px-4 text-body font-medium text-primary transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-selected focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span aria-hidden="true" className="text-(--heart)">
                <HeartIcon />
              </span>
              Support Continuum
            </a>
          </div>
        )}
      </div>
    </footer>
  );
}
