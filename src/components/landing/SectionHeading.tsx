import type { ReactNode } from "react";

/** A centred section title with the short accent bar above it. */
export function SectionHeading({
  id,
  children,
  subtitle,
}: {
  id: string;
  children: ReactNode;
  subtitle?: string;
}) {
  return (
    <div className="text-center">
      <span
        aria-hidden="true"
        className="mx-auto mb-5 block h-1 w-12 rounded-full bg-accent"
      />
      <h2
        id={id}
        className="text-[1.875rem] leading-tight font-bold text-balance"
      >
        {children}
      </h2>
      {subtitle && (
        <p className="mx-auto mt-3 max-w-xl text-secondary">{subtitle}</p>
      )}
    </div>
  );
}
