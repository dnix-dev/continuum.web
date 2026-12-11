import { Skeleton } from "@/components/ui/Skeleton";

/** A result row's shape while the search runs, for the list layout. */
export function ResultRowSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex items-center gap-3 rounded-lg bg-surface p-3 shadow-sm"
    >
      <Skeleton className="aspect-2/3 w-12 shrink-0 sm:w-14" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-3/5" />
        <Skeleton className="h-3 w-2/5" />
      </div>
      <Skeleton className="size-10 shrink-0 rounded-[12px]" />
    </div>
  );
}
