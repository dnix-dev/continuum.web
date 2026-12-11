import { Skeleton } from "@/components/ui/Skeleton";

/**
 * The title box's shape while it loads: the same card, poster and text sizes as
 * the real header, so nothing shifts when the title arrives.
 */
export function MediaSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="flex flex-col gap-6">
      <header className="grid grid-cols-[104px_minmax(0,1fr)] gap-x-3.5 gap-y-3 rounded-[20px] border border-border bg-surface p-3.5 shadow-sm min-[720px]:grid-cols-[168px_minmax(0,1fr)] min-[720px]:gap-x-5 min-[720px]:gap-y-0 min-[720px]:p-4">
        <div className="relative self-start min-[720px]:max-h-[320px] min-[720px]:min-h-[252px] min-[720px]:self-stretch">
          <Skeleton className="aspect-2/3 w-full rounded-[14px] min-[720px]:absolute min-[720px]:inset-0 min-[720px]:aspect-auto min-[720px]:size-full" />
        </div>
        <div className="flex min-w-0 flex-col gap-2.5 min-[720px]:py-1">
          <Skeleton className="h-[26px] w-2/3 rounded-sm min-[720px]:h-[34px]" />
          <Skeleton className="h-5 w-1/2 rounded-sm" />
          <Skeleton className="h-1.5 w-[60px] rounded-[3px] min-[720px]:w-[140px]" />
          <Skeleton className="h-4 w-1/3 rounded-sm" />
        </div>
      </header>
      <Skeleton className="h-24 rounded-lg" />
      <Skeleton className="h-64 rounded-lg" />
    </div>
  );
}
