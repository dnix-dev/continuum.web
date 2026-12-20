import { CountUp } from "@/components/ui/CountUp";
import { InfoIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { LOCALE } from "@/lib/locale";

/** One slim bar under the link row: imported, following, likes. */
export function ShareStats({
  id,
  imports,
  followers,
  hearts,
}: {
  id: string;
  imports: number;
  followers: number;
  hearts: number;
}) {
  const cells = [
    {
      label: "Imported",
      full: "Imported",
      n: imports,
      tip: "People who added a copy to their library",
    },
    {
      label: "Following",
      full: "Still following",
      n: followers,
      tip: "Copies that still get your updates",
    },
    {
      label: "Likes",
      full: "Likes",
      n: hearts,
      tip: "People who liked this group",
    },
  ];
  const none = imports === 0 && followers === 0 && hearts === 0;
  return (
    <>
      <ul
        role="list"
        className="mt-3 grid h-[52px] grid-cols-3 divide-x divide-border rounded-[14px] bg-tint shadow-[inset_0_0_0_1px_var(--border)]"
      >
        {cells.map((cell) => (
          <li
            key={cell.label}
            title={`${cell.full}: ${cell.tip}`}
            aria-label={`${cell.n.toLocaleString(LOCALE)} ${cell.full}. ${cell.tip}`}
            className="flex min-w-0 flex-col items-center justify-center"
          >
            <span
              className={cn(
                "text-[16px] leading-tight font-bold tabular-nums",
                cell.n === 0 ? "text-muted" : "text-primary",
              )}
            >
              <CountUp value={cell.n} id={`${id}:${cell.full}`} />
            </span>
            <span className="text-[12px] leading-tight text-muted">
              {cell.label}
            </span>
          </li>
        ))}
      </ul>
      {none && (
        <p className="mt-2 flex items-start gap-1.5 text-[12.5px] leading-snug text-muted [&_svg]:mt-px [&_svg]:size-3.5 [&_svg]:shrink-0">
          <InfoIcon />
          Nobody has imported this group yet. Share the link to get started.
        </p>
      )}
    </>
  );
}
