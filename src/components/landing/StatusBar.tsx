/** A slim progress bar: an 84px track with an accent fill. */
export function StatusBar({
  label,
  value,
  max,
}: {
  label: string;
  value: number;
  max: number;
}) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className="h-1 w-[84px] overflow-hidden rounded-full bg-selected"
    >
      <div
        className="h-full rounded-full bg-accent"
        style={{ width: `${(value / max) * 100}%` }}
      />
    </div>
  );
}
