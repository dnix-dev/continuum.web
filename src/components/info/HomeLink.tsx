import { cn } from "@/lib/cn";

/**
 * A full load of the front page rather than a client-side step, so it works
 * even when the app on screen has broken.
 */
export function HomeLink({ quiet }: { quiet?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-html-link-for-pages
    <a
      href="/"
      className={cn(
        "inline-flex min-h-11 items-center justify-center rounded-md px-4 font-medium transition-colors duration-(--dur-fast) ease-(--ease)",
        quiet
          ? "bg-hover text-primary hover:bg-selected"
          : "bg-accent text-on-accent hover:bg-accent-hover",
      )}
    >
      Go to the front page
    </a>
  );
}
