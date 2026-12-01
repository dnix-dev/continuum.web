import type { ReactNode } from "react";
import { Poster } from "@/components/media/Poster";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { typeLabel } from "@/lib/mediaTypes";
import { duration } from "@/lib/titleInfo";
import type { SearchResult } from "@/types/media";
import { FittedText } from "./FittedText";

export function ResultCard({
  result,
  runtime,
  added,
  adding,
  busy,
  onAdd,
  children,
}: {
  result: SearchResult;
  /** Movies only, in minutes, once known. */
  runtime?: number;
  added: boolean;
  adding: boolean;
  /** Another title is being added. */
  busy: boolean;
  onAdd: () => void;
  /** A question to answer before it can be added; replaces the Add button. */
  children?: ReactNode;
}) {
  return (
    // Every card is one height, with the poster filling the left side. Nothing
    // scrolls: the description is cut where the room ends. Only the chapter
    // question may make a card taller.
    <article
      className={cn(
        "group flex overflow-hidden rounded-lg bg-surface shadow-sm transition-shadow duration-(--dur-fast) ease-(--ease) hover:shadow-md",
        children ? "min-h-64 @[26rem]:min-h-72" : "h-64 @[26rem]:h-72",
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
            {typeLabel(result.type)}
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
          <Button
            variant={added || adding ? "secondary" : "primary"}
            // With a mouse, Add waits until the card is pointed at or reached
            // by keyboard. Touch screens always show it.
            className={cn(
              "absolute right-4 bottom-4 shadow-md transition-opacity duration-(--dur-fast) ease-(--ease)",
              // Solid even when it can't be pressed, so text doesn't show through.
              (added || adding) && "bg-raised disabled:opacity-100",
              !added &&
                !adding &&
                "group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:hover)]:opacity-0",
            )}
            disabled={added || busy}
            aria-label={`${added ? "Added" : "Add"}: ${result.title}`}
            onClick={onAdd}
          >
            {added ? "Added" : adding ? "Adding…" : "Add"}
          </Button>
        )}
      </div>
    </article>
  );
}
