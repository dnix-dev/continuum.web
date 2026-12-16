import { cn } from "@/lib/cn";

/**
 * "18 / 120" with a ring that fills as the text grows: amber from `near`, when
 * it also says how many are left, and red at the limit.
 */
export function CountRing({
  length,
  max,
  near,
  size = 18,
  stroke = 2.4,
  id,
}: {
  length: number;
  max: number;
  near: number;
  size?: number;
  stroke?: number;
  id?: string;
}) {
  const full = length >= max;
  const close = length >= near && !full;
  const radius = (size - stroke) / 2;
  const around = 2 * Math.PI * radius;
  return (
    <p
      id={id}
      className={cn(
        "flex shrink-0 items-center gap-1.5 text-[12.5px] font-semibold text-muted tabular-nums",
        close && "text-(--warn-text)",
        full && "text-danger",
      )}
    >
      <svg
        aria-hidden="true"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-selected"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${(around * Math.min(length, max)) / max} ${around}`}
          className={cn(
            "stroke-accent",
            close && "stroke-(--warn-dot)",
            full && "stroke-danger",
          )}
        />
      </svg>
      {close
        ? `${max - length} left · ${length} / ${max}`
        : `${length} / ${max}`}
    </p>
  );
}
