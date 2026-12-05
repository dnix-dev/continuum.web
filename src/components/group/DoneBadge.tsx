import { DoneIcon } from "@/components/ui/icons";

/** A finished title's mark in a group: a soft badge where the button would be. */
export function DoneBadge() {
  return (
    <span className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-3.5 text-sm font-semibold text-on-accent [&_svg]:size-4">
      <DoneIcon />
      Done
    </span>
  );
}
