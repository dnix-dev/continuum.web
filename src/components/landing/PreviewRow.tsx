import type { ReactNode } from "react";
import { StatusMark } from "@/components/ui/StatusMark";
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
        "flex min-h-14 items-center gap-2 rounded-md border px-2 py-2 lg:gap-3",
        done ? "border-done-border bg-done" : "border-transparent",
      )}
    >
      <StatusMark status={done ? "done" : trailing ? "progress" : "new"} />
      {leading}
      <span className="min-w-0 flex-1">
        {/* The mark beside it is only a picture. */}
        {done && <span className="sr-only">Done: </span>}
        <span className="block text-caption font-medium lg:text-body">
          {title}
        </span>
        {detail && (
          <span className="block text-caption text-secondary">{detail}</span>
        )}
      </span>
      {trailing}
    </li>
  );
}
