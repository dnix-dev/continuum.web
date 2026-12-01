import { Dialog } from "@base-ui/react/dialog";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import type { TitleInfo } from "@/lib/titleInfo";
import { Poster } from "./Poster";
import { Overview } from "./Overview";
import { SourceLink } from "./SourceLink";

export function InfoBody({
  info,
  onRetry,
  compact,
}: {
  info: TitleInfo | null | undefined;
  onRetry: () => void;
  /** Smaller, with a long description cut short, to sit beside a poster. */
  compact?: boolean;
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
  const paired = compact && info.facts.length > 4;
  return (
    <>
      <Overview
        text={info.overview ?? "No description available."}
        compact={compact}
      />
      <dl
        className={cn(
          "flex flex-col divide-y divide-border",
          compact && "text-caption",
          // A series has more facts, so they pair up to keep the height.
          paired && "grid grid-cols-2 gap-x-4",
        )}
      >
        {info.facts.map(({ label, value }) => (
          <div
            key={label}
            className={cn(
              "flex gap-3",
              compact ? "py-0.5" : "py-2",
              paired && label === "Genres" && "col-span-2",
            )}
          >
            <dt
              className={cn(
                "shrink-0 text-secondary",
                compact ? "w-24" : "w-32",
              )}
            >
              {label}
            </dt>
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
  withPoster,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  sourceId: string;
  info: TitleInfo | null | undefined;
  onRetry: () => void;
  /** For a film in a list; a title's page already shows its poster. */
  withPoster?: boolean;
}) {
  const poster = withPoster ? info?.posterUrl : undefined;
  // For a film from 640px: the poster fills the left side, and only the words
  // beside it scroll. On phones the whole window scrolls.
  const column = withPoster && "sm:col-start-2 sm:px-5";
  const art = "sm:col-start-1 sm:row-span-3 sm:row-start-1 sm:size-full";
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-30 bg-backdrop" />
        <Dialog.Popup
          className={cn(
            "fixed top-1/2 left-1/2 z-30 flex max-h-[85dvh] w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 overflow-y-auto overscroll-contain rounded-lg bg-raised p-5 shadow-lg",
            // A set size from the start, so it doesn't jump on loading.
            withPoster &&
              "sm:grid sm:h-[min(30rem,85dvh)] sm:w-[min(46rem,calc(100vw-2rem))] sm:grid-cols-[min(20rem,45%)_minmax(0,1fr)] sm:grid-rows-[auto_minmax(0,1fr)_auto] sm:gap-x-0 sm:overflow-hidden sm:p-0",
          )}
        >
          <Dialog.Title
            className={cn(
              "text-title font-semibold break-words",
              column,
              withPoster && "sm:pt-5",
            )}
          >
            {title}
          </Dialog.Title>
          {poster ? (
            <Poster
              id={sourceId}
              title={title}
              src={poster}
              className={cn("w-36 self-center rounded-md sm:rounded-none", art)}
            />
          ) : (
            withPoster &&
            (info === undefined ? (
              <Skeleton className={cn("hidden sm:block", art)} />
            ) : (
              <Poster
                id={sourceId}
                title={title}
                className={cn("hidden rounded-none sm:inline-flex", art)}
              />
            ))
          )}
          <div
            // Focusable, so a keyboard can scroll it.
            tabIndex={withPoster ? 0 : undefined}
            role={withPoster ? "group" : undefined}
            aria-label={withPoster ? `About ${title}` : undefined}
            className={cn(
              "flex flex-col gap-3",
              column,
              withPoster && "sm:overflow-y-auto sm:overscroll-contain",
            )}
          >
            <InfoBody info={info} onRetry={onRetry} />
          </div>
          <div
            className={cn(
              "flex shrink-0 items-center justify-between gap-3",
              column,
              withPoster && "sm:pb-5",
            )}
          >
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
