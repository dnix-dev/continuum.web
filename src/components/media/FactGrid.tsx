import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { FitLine } from "@/components/ui/FitLine";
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
            "flex min-w-0 flex-col rounded-[12px] bg-tint px-3 py-1.5",
            index > 2 && "max-[720px]:hidden",
          )}
        >
          <dt className="text-[8.5px] leading-normal font-bold tracking-[0.05em] text-muted uppercase min-[720px]:text-[10.5px]">
            <FitLine text={label} />
          </dt>
          <dd
            title={value}
            // At the foot of the box, so values line up across the row.
            className="mt-auto text-xs font-semibold text-primary min-[720px]:text-sm"
          >
            <FitLine text={value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
