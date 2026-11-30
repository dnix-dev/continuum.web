import { useId, type ComponentProps, type ReactNode } from "react";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/cn";

export function Field({
  label,
  error,
  trailing,
  className,
  ...props
}: ComponentProps<"input"> & {
  label: string;
  error?: string;
  trailing?: ReactNode;
}) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-caption font-medium">
        {label}
      </label>
      <div className="relative">
        <Input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            error && "border-danger",
            trailing && "pr-18",
            className,
          )}
          {...props}
        />
        {trailing && (
          <div className="absolute inset-y-0 right-0 flex">{trailing}</div>
        )}
      </div>
      {error && (
        <p id={errorId} className="text-caption text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
