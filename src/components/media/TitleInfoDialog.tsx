import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
import type { TitleInfo } from "@/lib/titleInfo";
import { Poster } from "./Poster";
import { FactGrid } from "./FactGrid";
import { Overview } from "./Overview";
import { SourceLink } from "./SourceLink";
import { PlayIcon } from "@/components/ui/icons";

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

  // The trailer is a round button over the picture's top-right corner; on a phone the
  // close button is there, so it takes the bottom-right one.
  const withTrailer =
    media && trailer ? (
      // The modal sizes its direct child to the whole picture, so the link
      // goes inside a wrapper that does the same.
      <div className="relative [&>:first-child]:size-full">
        {media}
        <a
          href={trailer}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Watch the trailer for ${title}, opens in a new tab`}
          className="absolute right-3 bottom-3 z-10 inline-flex h-8 items-center gap-1.5 rounded-full bg-accent px-3 text-[13px] font-semibold text-on-accent shadow-(--shadow-deck-pill) transition-[background-color,color,translate] duration-150 ease-out outline-none hover:-translate-y-px hover:bg-accent-hover focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:top-3 sm:bottom-auto [&_svg]:size-3.5"
        >
          <PlayIcon />
          Trailer
        </a>
      </div>
    ) : (
      media
    );

  return (
    <Modal
      size={withPoster ? "lg" : "md"}
      title={title}
      media={withTrailer}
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
      </div>
    </Modal>
  );
}
