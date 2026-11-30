import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function Textarea({
  label,
  className,
  ...props
}: ComponentProps<"textarea"> & { label: string }) {
  const id = useId();

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-caption font-medium">
        {label}
      </label>
      <textarea
        id={id}
        rows={2}
        maxLength={1000}
        className={cn(
          "w-full resize-y rounded-md border border-border bg-surface px-4 py-2.5 text-body text-primary shadow-sm placeholder:text-muted",
          className,
        )}
        {...props}
      />
    </div>
  );
}
