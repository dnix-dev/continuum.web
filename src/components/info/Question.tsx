import type { ReactNode } from "react";

/** A question that opens to show its answer. */
export function Question({
  question,
  children,
}: {
  question: string;
  children: ReactNode;
}) {
  return (
    <details className="group rounded-md border border-border bg-surface">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-md px-4 py-3 font-medium outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] [&::-webkit-details-marker]:hidden">
        {question}
        <span
          aria-hidden="true"
          className="shrink-0 text-[20px] leading-none text-accent transition-transform group-open:rotate-45 motion-reduce:transition-none"
        >
          +
        </span>
      </summary>
      <p className="px-4 pb-4 text-secondary">{children}</p>
    </details>
  );
}
