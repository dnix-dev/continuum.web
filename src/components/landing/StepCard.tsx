import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * One numbered step. On a phone the icon sits beside the title; from there up
 * the icon, title and words stack.
 */
export function StepCard({
  number,
  last,
  icon,
  title,
  text,
}: {
  number: number;
  /** The final step's badge is filled. */
  last: boolean;
  icon: ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="relative grid h-full grid-cols-[56px_minmax(0,1fr)] content-start items-center gap-3.5 rounded-lg border border-border bg-surface p-[18px] shadow-(--shadow-info) transition-[translate,box-shadow] duration-200 ease-(--ease) hover:-translate-y-0.5 hover:shadow-(--shadow-demo) motion-reduce:transition-none min-[720px]:flex min-[720px]:flex-col min-[720px]:items-start min-[720px]:p-5 min-[1100px]:p-6">
      <span
        aria-hidden="true"
        className="flex size-14 items-center justify-center rounded-[16px] bg-(--soft) text-accent shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-8"
      >
        {icon}
      </span>
      {/* The list already numbers the steps for a screen reader. */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-[18px] right-[18px] flex h-[26px] items-center rounded-full px-2.5 text-[12px] font-bold tracking-[0.04em] uppercase transition-[scale,opacity] delay-300 duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] motion-reduce:transition-none min-[720px]:top-5 min-[720px]:right-5 min-[1100px]:top-6 min-[1100px]:right-6 [[data-reveal=waiting]_&]:scale-50 [[data-reveal=waiting]_&]:opacity-0",
          last ? "bg-accent text-on-accent" : "bg-hover text-secondary",
        )}
      >
        Step {number}
      </span>
      <h3 className="pr-[72px] text-[18px] leading-snug font-bold min-[720px]:pr-0">
        {title}
      </h3>
      <p className="col-span-2 text-[14.5px] leading-[1.6] text-secondary">
        {text}
      </p>
    </div>
  );
}
