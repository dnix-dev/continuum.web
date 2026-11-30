import Image from "next/image";
import { cn } from "@/lib/cn";

export function Avatar({
  name,
  image,
  className,
}: {
  name: string;
  image?: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent text-body font-semibold text-on-accent",
        className,
      )}
    >
      {image ? (
        <Image src={image} alt="" width={36} height={36} unoptimized />
      ) : (
        name.charAt(0).toUpperCase()
      )}
    </span>
  );
}
