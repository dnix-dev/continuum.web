import { cn } from "@/lib/cn";

/** Where someone part-way through says how far they've read; optional. */
export function LastReadField({
  id,
  value,
  error,
  onChange,
  className,
}: {
  id: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)}>
      <label htmlFor={id} className="text-[12.5px] font-semibold text-primary">
        Last chapter I&apos;ve read{" "}
        <span className="font-normal text-muted">(optional)</span>
      </label>
      <input
        id={id}
        inputMode="numeric"
        autoComplete="off"
        placeholder="None yet"
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value.trim())}
        className={cn(
          "h-11 w-full min-w-0 rounded-md bg-surface text-center text-[16px] font-bold text-primary shadow-[inset_0_0_0_1px_var(--border)] outline-none placeholder:font-normal placeholder:text-muted focus-visible:shadow-[inset_0_0_0_1px_var(--accent),0_0_0_3px_var(--ring)]",
          error && "shadow-[inset_0_0_0_1px_var(--danger)]",
        )}
      />
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-[12px] leading-[1.4] font-semibold text-danger"
        >
          {error}
        </p>
      )}
    </div>
  );
}
