import { GlobeIcon } from "@/components/ui/icons";
import { Tip } from "@/components/ui/tip";

/** A small globe beside a title that came from an online source, with what it says. */
export function SourceMark({ label }: { label: string }) {
  return (
    <Tip label={label}>
      <span
        role="img"
        aria-label={label}
        className="ml-1.5 inline-flex size-4 translate-y-[2px] items-center justify-center text-muted [&_svg]:size-3.5"
      >
        <GlobeIcon />
      </span>
    </Tip>
  );
}
