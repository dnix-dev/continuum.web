import { cn } from "@/lib/cn";
import { CARD } from "./InfoCard";

/** One numbered step: a ringed badge, a bold title and a short line, centred. */
export function StepCard({
  number,
  title,
  text,
}: {
  number: number;
  title: string;
  text: string;
}) {
  return (
    <div className={cn(CARD, "h-full px-[22px] py-6 text-center")}>
      <span
        aria-hidden="true"
        className="mx-auto mb-4 flex size-10 items-center justify-center rounded-full bg-accent font-bold text-on-accent shadow-[0_0_0_6px_var(--surface),0_0_0_7px_var(--accent-soft)]"
      >
        {number}
      </span>
      <h3 className="text-[1.0625rem] leading-snug font-bold">{title}</h3>
      <p className="mx-auto mt-2 max-w-xs text-[0.90625rem] leading-[1.6] text-secondary">
        {text}
      </p>
    </div>
  );
}
