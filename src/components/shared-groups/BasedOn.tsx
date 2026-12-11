import { cn } from "@/lib/cn";
import { Marquee } from "@/components/ui/Marquee";

/** Credit for a group that began as a copy of someone's shared one. */
export function BasedOn({
  name,
  className,
}: {
  /** The creator's name, or "your" for the viewer's own. */
  name?: string;
  className?: string;
}) {
  if (!name) return null;
  return (
    <p className={cn("min-w-0 text-[12.5px] text-muted", className)}>
      <Marquee>
        Based on{" "}
        <b className="font-semibold text-secondary">
          {name === "your" ? name : `${name}’s`}
        </b>{" "}
        group
      </Marquee>
    </p>
  );
}
