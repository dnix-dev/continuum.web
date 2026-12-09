import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
import type { TitleInfo } from "@/lib/titleInfo";
import { Poster } from "./Poster";
import { FactGrid } from "./FactGrid";
import { Overview } from "./Overview";
import { SourceLink } from "./SourceLink";
import { TrailerRow } from "./TrailerLink";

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
  return (
    <>
      <Overview
        text={info.overview ?? "No description available."}
        compact={compact}
      />
      {compact ? (
        <FactGrid facts={info.facts} />
      ) : (
        <dl className="flex flex-col divide-y divide-border">
          {info.facts.map(({ label, value }) => (
            <div
              key={label}
              className="flex min-h-11 items-center justify-between gap-4 py-2"
            >
              <dt className="shrink-0 text-secondary">{label}</dt>
              <dd className="min-w-0 text-right font-semibold break-words text-primary">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </>
  );
}

export function TitleInfoDialog({
  open,
  onOpenChange,
  title,
  sourceId,
  info,
  onRetry,
  withPoster,
  trailer,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  sourceId: string;
  info: TitleInfo | null | undefined;
  onRetry: () => void;
  /** For a film in a list; a title's page already shows its poster. */
  withPoster?: boolean;
  /** A link to the trailer, when there is one. */
  trailer?: string | null;
}) {
  if (!open) return null;
  const poster = withPoster ? info?.posterUrl : undefined;
  // The picture fills the side of the panel (the top of a phone's sheet); a
  // blank one stands in while loading, so the panel never changes size.
  const media = !withPoster ? undefined : poster ? (
    <Poster id={sourceId} title={title} src={poster} className="rounded-none" />
  ) : info === undefined ? (
    <Skeleton className="rounded-none" />
  ) : (
    <Poster id={sourceId} title={title} className="rounded-none" />
  );

  return (
    <Modal
      size={withPoster ? "lg" : "md"}
      title={title}
      media={media}
      onClose={() => onOpenChange(false)}
      footerStart={<SourceLink sourceId={sourceId} />}
      footer={
        <Button
          variant="soft"
          className={MODAL_BUTTON}
          onClick={() => onOpenChange(false)}
        >
          Close
        </Button>
      }
    >
      <div
        // Focusable, so a keyboard can scroll it.
        tabIndex={withPoster ? 0 : undefined}
        role={withPoster ? "group" : undefined}
        aria-label={withPoster ? `About ${title}` : undefined}
        className="flex flex-col gap-3"
      >
        <InfoBody info={info} onRetry={onRetry} />
        <TrailerRow url={trailer ?? null} title={title} />
      </div>
    </Modal>
  );
}
