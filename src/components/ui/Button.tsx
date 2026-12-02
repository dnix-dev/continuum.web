import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const variants = {
  primary: "bg-accent text-on-accent hover:bg-accent-hover",
  secondary: "border border-field/60 bg-hover text-primary hover:bg-selected",
  // A quiet filled button, no outline: for the choices beside a primary one.
  soft: "bg-hover text-primary hover:bg-selected",
  danger: "bg-danger text-on-danger hover:brightness-90",
};

export function Button({
  variant = "primary",
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & { variant?: keyof typeof variants }) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 text-body font-medium transition-colors duration-(--dur-fast) ease-(--ease) disabled:opacity-50",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
