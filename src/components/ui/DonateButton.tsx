import Link from "next/link";
import { HeartIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

// Set in .env to show the "Support" button; without it the button is left out.
export const DONATE_URL = process.env.NEXT_PUBLIC_DONATE_URL;

/** A link to the donation page: this app's own page opens here, another site in a new tab. */
export function DonateButton({
  className,
  short = false,
}: {
  className?: string;
  /** Says only "Support" on a phone, where it shares a row. */
  short?: boolean;
}) {
  if (!DONATE_URL) return null;
  const style = cn(
    "inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-[12px] bg-(--heart-bg) px-4 text-[14px] font-semibold whitespace-nowrap text-(--heart-text) shadow-[inset_0_0_0_1px_var(--heart-line)] outline-none hover:brightness-95 focus-visible:shadow-[0_0_0_3px_var(--ring)] sm:h-10 [&_svg]:size-[18px]",
    className,
  );
  const content = (
    <>
      <span aria-hidden="true" className="text-(--heart)">
        <HeartIcon />
      </span>
      <span>
        Support<span className={cn(short && "max-sm:hidden")}> Continuum</span>
      </span>
    </>
  );
  // A path on this site is opened here, like any other page.
  if (DONATE_URL.startsWith("/")) {
    return (
      <Link href={DONATE_URL} aria-label="Support Continuum" className={style}>
        {content}
      </Link>
    );
  }
  return (
    <a
      href={DONATE_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Support Continuum"
      className={style}
    >
      {content}
    </a>
  );
}
