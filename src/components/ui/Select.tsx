import { useId, type ComponentProps } from "react";

export function Select({
  label,
  options,
  ...props
}: ComponentProps<"select"> & {
  label: string;
  options: { value: string; label: string }[];
}) {
  const id = useId();

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-caption font-medium">
        {label}
      </label>
      <select
        id={id}
        className="min-h-11 w-full rounded-md border border-border bg-surface px-3 text-body text-primary shadow-sm"
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
