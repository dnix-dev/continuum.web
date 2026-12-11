import { Skeleton } from "@/components/ui/Skeleton";

/** The app's shape, drawn while its library is on its way. */
export function AppSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="flex h-dvh gap-4 p-4">
      <Skeleton className="hidden w-(--sidebar-w-collapsed) lg:block" />
      <Skeleton className="flex-1" />
    </div>
  );
}
