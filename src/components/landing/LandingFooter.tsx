import Link from "next/link";

const LINKS = [
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

export function LandingFooter() {
  return (
    <footer className="flex flex-col gap-2 border-t border-border pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-caption text-muted lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-col gap-3">
        <p className="text-body font-semibold text-primary">Continuum</p>
        <p className="max-w-md">
          Continuum is a progress tracker, not a streaming or reading service.
          It doesn&apos;t host, stream or link to any shows, movies, comics or
          books.
        </p>
        <p className="max-w-md">
          This product uses TMDB and the TMDB APIs but is not endorsed,
          certified, or otherwise approved by TMDB. TV data also from TVmaze (CC
          BY-SA). Comics and novels from MangaUpdates.
        </p>
      </div>
      <nav aria-label="Footer" className="flex gap-2">
        {LINKS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="flex min-h-11 min-w-11 items-center rounded-sm pr-3 hover:text-primary"
          >
            {label}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
