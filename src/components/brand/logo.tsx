import Link from "next/link";
import { cn } from "@/lib/cn";
import { LogoMark } from "./logo-mark";

const SIZES = {
  sm: { mark: 24, text: "text-[18px]" },
  md: { mark: 32, text: "text-[22px]" },
  lg: { mark: 40, text: "text-[28px]" },
};

/** The word "Continuum", in the brand font. Also used where the mark is a button. */
export function Wordmark({
  size = "md",
  className,
}: {
  size?: keyof typeof SIZES;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "font-brand font-extrabold tracking-tight text-primary",
        SIZES[size].text,
        className,
      )}
    >
      Continuum
    </span>
  );
}

/** The mark and the name, as a link home. */
export function Logo({
  size = "md",
  markOnly = false,
  className,
}: {
  size?: keyof typeof SIZES;
  markOnly?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/"
      aria-label="Continuum home"
      className={cn(
        "inline-flex min-h-11 items-center gap-2.5 rounded-sm",
        className,
      )}
    >
      <LogoMark variant="tile" size={SIZES[size].mark} />
      {!markOnly && <Wordmark size={size} />}
    </Link>
  );
}
