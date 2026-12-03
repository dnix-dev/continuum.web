import type { TitleInfo } from "@/lib/titleInfo";

/** Facts as small tiles, each label above its value. */
export function FactGrid({ facts }: { facts: TitleInfo["facts"] }) {
  if (!facts.length) return null;
  return (
    <dl className="mt-3.5 grid grid-cols-2 gap-2 min-[720px]:grid-cols-[repeat(auto-fit,minmax(150px,1fr))]">
      {facts.map(({ label, value }) => (
        <div
          key={label}
          className="min-w-0 rounded-[12px] bg-hover px-2.5 py-1.5 min-[720px]:px-3 min-[720px]:py-2"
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
