import { HeartIcon } from "@/components/ui/icons";

// Set in .env to show the "Support" button; without it the button is left out.
export const DONATE_URL = process.env.NEXT_PUBLIC_DONATE_URL;

/** A quiet link to the donation page, which opens in a new tab. */
export function DonateButton() {
  if (!DONATE_URL) return null;
  return (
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
  );
}
