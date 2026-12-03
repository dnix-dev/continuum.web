import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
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
            "min-w-0 rounded-[12px] bg-hover px-3 py-1.5",
            index > 2 && "max-[719px]:hidden",
          )}
        >
          <dt className="truncate text-[10.5px] font-bold tracking-[0.05em] text-muted uppercase">
            {label}
          </dt>
          <dd
            title={value}
            className="truncate text-sm font-semibold text-primary"
          >
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
