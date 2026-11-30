import { Dialog } from "@base-ui/react/dialog";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import type { TitleInfo } from "@/lib/titleInfo";
import { SourceLink } from "./SourceLink";

function Body({
  info,
  onRetry,
}: {
  info: TitleInfo | null | undefined;
  onRetry: () => void;
}) {
  if (info === undefined) {
    return (
      <div role="status" aria-label="Loading" className="flex flex-col gap-2">
        {[1, 2, 3].map((row) => (
          <Skeleton key={row} className="h-5 rounded-sm" />
        ))}
      </div>
    );
  }
  if (info === null) {
    return (
      <div role="alert" className="flex flex-col items-start gap-2">
        <p>Couldn&apos;t get the details. Check your connection.</p>
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }
  return (
    <>
      <p className="break-words text-secondary">
        {info.overview ?? "No description available."}
      </p>
      <dl className="flex flex-col divide-y divide-border">
        {info.facts.map(({ label, value }) => (
          <div key={label} className="flex gap-3 py-2">
            <dt className="w-32 shrink-0 text-secondary">{label}</dt>
            <dd className="min-w-0 font-medium break-words">{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

/** Escape, a backdrop tap and focus are handled by Base UI. */
export function TitleInfoDialog({
  open,
  onOpenChange,
  title,
  sourceId,
  info,
  onRetry,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  sourceId: string;
  info: TitleInfo | null | undefined;
  onRetry: () => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-30 bg-backdrop" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-30 flex max-h-[85dvh] w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 overflow-y-auto overscroll-contain rounded-lg bg-raised p-5 shadow-lg">
          <Dialog.Title className="text-title font-semibold break-words">
            {title}
          </Dialog.Title>
          <Body info={info} onRetry={onRetry} />
          <div className="flex shrink-0 items-center justify-between gap-3">
            <SourceLink sourceId={sourceId} />
            <Dialog.Close
              render={<Button variant="secondary" className="ml-auto" />}
            >
              Close
            </Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
