import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { CheckIcon } from "./icons";

/** Round "watched" toggle. Wrap it in a label to make a whole row tappable. */
export function Checkbox({
  className,
  ...props
}: Omit<ComponentProps<"input">, "type">) {
  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      <input type="checkbox" className="peer sr-only" {...props} />
      <span className="flex size-7 items-center justify-center rounded-full border-2 border-(--text-muted) text-on-accent transition-colors duration-(--dur-fast) ease-(--ease) peer-checked:border-accent peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100">
        <CheckIcon />
      </span>
    </span>
  );
}
