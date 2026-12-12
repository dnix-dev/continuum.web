import type { ComponentType, ReactNode } from "react";
import { FaAmazon } from "react-icons/fa6";
import {
  SiAppletv,
  SiCrunchyroll,
  SiMax,
  SiNetflix,
  SiParamountplus,
  SiYoutube,
} from "react-icons/si";
import { TbBrandDisney, TbDownload } from "react-icons/tb";
import { cn } from "@/lib/cn";
import { SERVICES } from "@/lib/sources";

/**
 * The mark for each service, from the react-icons packages. Hulu and Peacock
 * have none there, so their chip shows the first letter. Prime Video's is the
 * Amazon mark, the nearest there is.
 */
const MARKS: Record<string, ComponentType<{ className?: string }>> = {
  netflix: SiNetflix,
  max: SiMax,
  appletv: SiAppletv,
  disney: TbBrandDisney,
  prime: FaAmazon,
  crunchyroll: SiCrunchyroll,
  paramount: SiParamountplus,
  youtube: SiYoutube,
  downloaded: TbDownload,
};

/**
 * A service's mark on a white chip, in dark ink. With no mark for it, the chip
 * shows the name's first letter. Decorative: the service's name is written
 * beside it.
 */
export function ServiceLogo({
  service,
  size = 40,
  className,
  children,
}: {
  /** A key of `SERVICES`. */
  service?: string;
  size?: 40 | 24 | 20;
  className?: string;
  /** An icon in place of a mark, such as "none" or "other". */
  children?: ReactNode;
}) {
  const found = SERVICES.find((one) => one.key === service);
  const Mark = found ? MARKS[found.key] : undefined;

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden bg-(--logo-chip) text-(--logo-ink) shadow-[inset_0_0_0_1px_var(--logo-chip-line)]",
        size === 40 && "size-10 rounded-[12px]",
        size === 24 && "size-6 rounded-[7px]",
        size === 20 && "size-5 rounded-[6px]",
        className,
      )}
    >
      {children ??
        (Mark ? (
          <Mark className={size === 40 ? "size-[22px]" : "size-[62%]"} />
        ) : (
          <span
            className={cn(
              "font-extrabold text-muted",
              size === 40 ? "text-[15px]" : "text-[11px]",
            )}
          >
            {found?.name.charAt(0)}
          </span>
        ))}
    </span>
  );
}
