import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { Marquee } from "@/components/ui/Marquee";
import type { TitleInfo } from "@/lib/titleInfo";

/** Facts as small tiles, each label above its value. */
export function FactGrid({ facts }: { facts: TitleInfo["facts"] }) {
  if (!facts.length) return null;
  return (
    <dl
      style={{ "--n": Math.min(facts.length, 5) } as CSSProperties}
      className="grid grid-cols-3 gap-2 min-[720px]:grid-cols-[repeat(var(--n),minmax(0,1fr))]"
    >
      {facts.slice(0, 5).map(({ label, value }, index) => (
        <div
          key={label}
          // A phone has room for three.
          className={cn(
            "min-w-0 rounded-[12px] bg-tint px-3 py-1.5",
            index > 2 && "max-[720px]:hidden",
          )}
        >
          <dt className="text-[8.5px] font-bold tracking-[0.05em] text-muted uppercase min-[720px]:text-[10.5px]">
            {/* As with the value: a long label slides up to 1024px, and is cut short wider. */}
            <span className="block min-[1025px]:hidden">
              <Marquee>{label}</Marquee>
            </span>
            <span className="hidden min-w-0 min-[1025px]:block">
              <Marquee>{label}</Marquee>
            </span>
          </dt>
          <dd
            title={value}
            className="text-xs font-semibold text-primary min-[720px]:text-sm"
          >
            {/* Up to 1024px a long value, such as the authors, slides; wider, it is cut short. */}
            <span className="block min-[1025px]:hidden">
              <Marquee>{value}</Marquee>
            </span>
            <span className="hidden min-w-0 min-[1025px]:block">
              <Marquee>{value}</Marquee>
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
