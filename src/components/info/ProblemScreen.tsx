import type { ReactNode } from "react";

/** A whole page for when there's nothing else to show: missing or broken. */
export function ProblemScreen({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  /** What can be done about it. */
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-8">
      <div className="flex w-full max-w-md flex-col items-center gap-3 rounded-lg bg-surface px-6 py-12 text-center shadow-sm">
        <p className="text-caption font-medium text-secondary">Continuum</p>
        <h1 className="text-title font-semibold">{title}</h1>
        <p className="text-secondary">{description}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          {children}
        </div>
      </div>
    </main>
  );
}
