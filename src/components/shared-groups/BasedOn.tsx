import { cn } from "@/lib/cn";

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
    <p className={cn("truncate text-[12.5px] text-muted", className)}>
      Based on{" "}
      <b className="font-semibold text-secondary">
        {name === "your" ? name : `${name}’s`}
      </b>{" "}
      group
    </p>
  );
}
