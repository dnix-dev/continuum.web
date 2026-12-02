import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { FIELD } from "./Input";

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
        className={cn(FIELD, "resize-y px-3 py-2.5", className)}
        {...props}
      />
    </div>
  );
}
