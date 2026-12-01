import { cn } from "@/lib/cn";
import type { TitleInfo } from "@/lib/titleInfo";

/** Facts in equal columns, each label above its value. */
export function FactGrid({ facts }: { facts: TitleInfo["facts"] }) {
  return (
    <dl
      className={cn(
        "grid grid-cols-2 gap-x-6 gap-y-3 text-caption",
        // Six make two even rows of three, where there's room.
        facts.length > 4 && "xl:grid-cols-3",
      )}
    >
      {facts.map(({ label, value }) => (
        <div key={label} className="min-w-0 border-t border-border pt-2">
          <dt className="text-secondary">{label}</dt>
          <dd className="font-medium break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
