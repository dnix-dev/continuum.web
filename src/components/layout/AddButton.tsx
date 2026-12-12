import type { ComponentProps, ReactNode } from "react";
import { PlusIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/**
 * The top bar's Add: the one solid colour on the bar, lifted with a soft
 * highlight and a tinted shadow so it feels pressable, and settling when
 * pressed. 40px tall like the controls beside it.
 */
export function AddButton({
  label = "Add",
  icon = <PlusIcon />,
  className,
  ...props
}: ComponentProps<"button"> & {
  /** The words beside the icon; "Add" in the top bar. */
  label?: ReactNode;
  /** The icon before them: a plus unless something else is asked for. */
  icon?: ReactNode;
}) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-10 shrink-0 items-center gap-2 rounded-md bg-accent pr-4 pl-3 text-body font-semibold text-on-accent shadow-(--shadow-add)",
        "transition-[background-color,translate,box-shadow] duration-150 ease-(--ease)",
        "hover:-translate-y-px hover:bg-accent-hover active:translate-y-0 active:shadow-(--shadow-add-pressed)",
        "focus-visible:shadow-(--shadow-add-focus) focus-visible:outline-none",
        "disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0 disabled:hover:bg-accent",
        // No lift for anyone who asked for less motion.
        "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className,
      )}
      {...props}
    >
      <span className="[&_svg]:size-4.5 [&_svg]:stroke-[2.2]">{icon}</span>
      {label}
    </button>
  );
}
