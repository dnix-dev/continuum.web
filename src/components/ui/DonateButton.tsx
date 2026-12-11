import { HeartIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

// Set in .env to show the "Support" button; without it the button is left out.
export const DONATE_URL = process.env.NEXT_PUBLIC_DONATE_URL;

/** A quiet link to the donation page, which opens in a new tab. */
export function DonateButton({ className }: { className?: string }) {
  if (!DONATE_URL) return null;
  return (
    <a
      href={DONATE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-[12px] bg-(--heart-bg) px-4 text-[14px] font-semibold whitespace-nowrap text-(--heart-text) shadow-[inset_0_0_0_1px_var(--heart-line)] outline-none hover:brightness-95 focus-visible:shadow-[0_0_0_3px_var(--ring)] sm:h-10 [&_svg]:size-[18px]",
        className,
      )}
    >
      <span aria-hidden="true" className="text-(--heart)">
        <HeartIcon />
      </span>
      Support Continuum
    </a>
  );
}
