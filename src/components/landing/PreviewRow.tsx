import type { ReactNode } from "react";
import { CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/** A static copy of an app row, used only in the landing page previews. */
export function PreviewRow({
  done,
  title,
  detail,
  trailing,
  leading,
}: {
  done: boolean;
  title: string;
  detail?: string;
  trailing?: ReactNode;
  leading?: ReactNode;
}) {
  return (
    <li
      className={cn(
        "flex min-h-14 items-center gap-3 rounded-md border px-2 py-2",
        done ? "border-done-border bg-done" : "border-transparent",
      )}
    >
      <span
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-full border-2",
          done
            ? "border-accent bg-accent text-on-accent"
            : "border-(--text-muted)",
        )}
      >
        {done && <CheckIcon />}
      </span>
      {leading}
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{title}</span>
        {detail && (
          <span className="block text-caption text-secondary">{detail}</span>
        )}
      </span>
      {trailing}
    </li>
  );
}
