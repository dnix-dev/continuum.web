import type { ReactNode } from "react";

/** The small tinted pill above a section's title. */
export function Eyebrow({
  icon,
  children,
}: {
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <p className="inline-flex min-h-[30px] items-center gap-2 rounded-full bg-(--soft) px-3.5 text-[12.5px] font-semibold text-(--accent-strong) shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-3.5">
      <span aria-hidden="true" className="flex">
        {icon}
      </span>
      {children}
    </p>
  );
}
