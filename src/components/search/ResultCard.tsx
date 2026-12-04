import type { ReactNode } from "react";
import { Poster } from "@/components/media/Poster";
import { AddButton } from "@/components/layout/AddButton";
import { Button } from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { typeLabel } from "@/lib/mediaTypes";
import { duration } from "@/lib/titleInfo";
import type { SearchResult } from "@/types/media";
import { FittedText } from "./FittedText";

/**
 * The button on a result: Add to library, or while that happens or once it has,
 * what that state allows: Open in library for a title you have, a plain
 * "Adding…" in between.
 */
function ResultAction({
  result,
  added,
  adding,
  busy,
  onAdd,
  onOpen,
  className,
  revealOnHover = false,
  addLabel = "Add to library",
  addedLabel = "Added",
  restore = false,
}: {
  result: SearchResult;
  added: boolean;
  adding: boolean;
  busy: boolean;
  onAdd: () => void;
  onOpen?: () => void;
  className?: string;
  revealOnHover?: boolean;
  /** The words on the Add button, when it adds to something else. */
  addLabel?: string;
  /** The words once it is there already, shown disabled with a tick. */
  addedLabel?: string;
  /** Brings back something removed: the soft button a deleted item's Restore uses. */
  restore?: boolean;
}) {
  if (added && onOpen) {
    return (
      <Button
        variant="secondary"
        className={cn("bg-raised shadow-md", className)}
        aria-label={`Open in library: ${result.title}`}
        onClick={(event) => {
          // The card itself opens on a click; once is enough.
          event.stopPropagation();
          onOpen();
        }}
      >
        <CheckIcon />
        Open in library
      </Button>
    );
  }
  if (added || adding) {
    return (
      <Button
        variant="secondary"
        // Solid even when it can't be pressed, so text doesn't show through.
        className={cn(
          "bg-raised shadow-md disabled:opacity-100",
          // Added: plainly unavailable, grey with a tick, and not pressable.
          added &&
            "border border-border text-muted disabled:cursor-not-allowed",
          className,
        )}
        disabled
        aria-label={`${added ? addedLabel : "Adding"}: ${result.title}`}
      >
        {added && <CheckIcon />}
        {added ? addedLabel : "Adding…"}
      </Button>
    );
  }
  if (restore) {
    return (
      <Button
        variant="soft"
        disabled={busy}
        aria-label={`${addLabel}: ${result.title}`}
        onClick={onAdd}
        className={cn(
          "min-h-10 rounded-[12px] px-3.5 text-sm font-semibold",
          className,
        )}
      >
        {addLabel}
      </Button>
    );
  }
  // The same button as the top bar's Add.
  return (
    <AddButton
      label={addLabel}
      className={cn(
        revealOnHover &&
          "transition-[background-color,translate,box-shadow,opacity] group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:hover)]:opacity-0",
        className,
      )}
      disabled={busy}
      aria-label={`${addLabel}: ${result.title}`}
      onClick={onAdd}
    />
  );
}

/** A result as one compact row, for the list layout. */
export function ResultRow({
  result,
  runtime,
  added,
  adding,
  busy,
  onAdd,
  onOpen,
  addLabel,
  addedLabel,
  restore,
  label,
  children,
}: {
  result: SearchResult;
  addLabel?: string;
  addedLabel?: string;
  restore?: boolean;
  /** Replaces the type, e.g. "Short film" for a movie of that length. */
  label?: string;
  runtime?: number;
  added: boolean;
  adding: boolean;
  busy: boolean;
  onAdd: () => void;
  onOpen?: () => void;
  /** A question to answer before it can be added; replaces the button. */
  children?: ReactNode;
}) {
  return (
    <article
      onClick={added && onOpen ? onOpen : undefined}
      className={cn(
        "flex flex-col gap-3 rounded-lg bg-surface p-3 shadow-sm transition-shadow duration-(--dur-fast) ease-(--ease) hover:shadow-md",
        added && onOpen && "cursor-pointer",
      )}
    >
      <div className="flex items-center gap-3">
        <Poster
          id={result.id}
          title={result.title}
          src={result.posterUrl}
          className="aspect-2/3 w-12 shrink-0 rounded-md sm:w-14"
        />
        <div className="min-w-0 flex-1">
          <h2 className="line-clamp-2 font-semibold break-words">
            {result.title}
          </h2>
          <p className="text-caption text-secondary">
            {label ?? typeLabel(result.type)}
            {result.year && ` · ${result.year}`}
            {runtime && ` · ${duration(runtime)}`}
            {result.rating && ` · ★ ${result.rating.toFixed(1)}`}
          </p>
          {result.genres && result.genres.length > 0 && (
            <p className="line-clamp-1 text-caption text-muted">
              {result.genres.join(", ")}
            </p>
          )}
          {result.overview && (
            <p className="mt-1 line-clamp-2 text-caption text-secondary">
              {result.overview}
            </p>
          )}
        </div>
        {!children && (
          <ResultAction
            result={result}
            added={added}
            adding={adding}
            busy={busy}
            onAdd={onAdd}
            onOpen={onOpen}
            addLabel={addLabel}
            addedLabel={addedLabel}
            restore={restore}
            className="shrink-0"
          />
        )}
      </div>
      {children && (
        <div className="border-t border-border pt-3">{children}</div>
      )}
    </article>
  );
}

export function ResultCard({
  result,
  runtime,
  added,
  adding,
  busy,
  onAdd,
  onOpen,
  label,
  addLabel,
  addedLabel,
  children,
}: {
  result: SearchResult;
  /** Replaces the type, e.g. "Short film" for a movie of that length. */
  label?: string;
  /** The words on the Add button, when it adds to something else. */
  addLabel?: string;
  /** The words once it is there already, shown disabled with a tick. */
  addedLabel?: string;
  /** Movies only, in minutes, once known. */
  runtime?: number;
  added: boolean;
  adding: boolean;
  /** Another title is being added. */
  busy: boolean;
  onAdd: () => void;
  /** Goes to the title's page in your library, once it has been added. */
  onOpen?: () => void;
  /** A question to answer before it can be added; replaces the Add button. */
  children?: ReactNode;
}) {
  return (
    // Every card is one height, with the poster filling the left side. Nothing
    // scrolls: the description is cut where the room ends. Only the chapter
    // question may make a card taller.
    <article
      // A title already in your library: the whole card goes to its page, for a
      // mouse. The button inside does the same for keyboards and screen readers.
      onClick={added && onOpen ? onOpen : undefined}
      className={cn(
        "group flex overflow-hidden rounded-lg bg-surface shadow-sm transition-shadow duration-(--dur-fast) ease-(--ease) hover:shadow-md",
        children ? "min-h-64 @[26rem]:min-h-72" : "h-64 @[26rem]:h-72",
        added && onOpen && "cursor-pointer",
      )}
    >
      <Poster
        id={result.id}
        title={result.title}
        src={result.posterUrl}
        className="aspect-auto h-auto w-32 self-stretch rounded-none text-large-title @[26rem]:w-44"
      />
      <div className="relative flex min-w-0 flex-1 flex-col gap-3 p-4 @[26rem]:p-5">
        <div>
          <h2 className="line-clamp-3 font-semibold break-words">
            {result.title}
          </h2>
          <p className="mt-1 text-caption text-secondary">
            {label ?? typeLabel(result.type)}
            {result.year && ` · ${result.year}`}
            {runtime && ` · ${duration(runtime)}`}
            {result.rating && (
              <>
                {" "}
                {/* Kept whole when the line wraps; `relative` holds the
                    hidden words in place, so they don't stretch the page. */}
                <span className="relative whitespace-nowrap">
                  <span aria-hidden="true">· ★ {result.rating.toFixed(1)}</span>
                  <span className="sr-only">
                    , rated {result.rating.toFixed(1)} out of 10
                  </span>
                </span>
              </>
            )}
          </p>
          {result.genres && result.genres.length > 0 && (
            <p className="mt-2 line-clamp-2 text-caption text-muted">
              {result.genres.join(", ")}
            </p>
          )}
        </div>
        {children ? (
          <div className="border-t border-border pt-3">{children}</div>
        ) : (
          <FittedText text={result.overview ?? "No description."} />
        )}
        {!children && (
          // Floats over the end of the text.
          <ResultAction
            result={result}
            added={added}
            adding={adding}
            busy={busy}
            onAdd={onAdd}
            onOpen={onOpen}
            addLabel={addLabel}
            addedLabel={addedLabel}
            className="absolute right-4 bottom-4"
            // With a mouse, Add waits until the card is pointed at or reached by
            // keyboard; touch screens always show it.
            revealOnHover
          />
        )}
      </div>
    </article>
  );
}
