"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Poster } from "@/components/media/Poster";
import { AddButton } from "@/components/layout/AddButton";
import { Button } from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/icons";
import { Marquee } from "@/components/ui/Marquee";
import { Tip } from "@/components/ui/tip";
import { CardRelation, RowRelation } from "@/components/group/Relations";
import { ResultInfo } from "@/components/search/ResultInfo";
import { cn } from "@/lib/cn";
import { typeLabel } from "@/lib/mediaTypes";
import { duration } from "@/lib/titleInfo";
import type { SearchResult } from "@/types/media";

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
  addTip,
  addedLabel = "Added",
  openLabel = "Open in library",
  shortAddLabel,
  shortOpenLabel,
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
  /** A hover hint for the Add button. */
  addTip?: string;
  /** The words once it is there already, shown disabled with a tick. */
  addedLabel?: string;
  /** The words on the button that goes to the title once it is in the library. */
  openLabel?: string;
  /** Shown in place of the Add words on a phone, where a row is short of room. */
  shortAddLabel?: string;
  /** Likewise for the words that open the title. */
  shortOpenLabel?: string;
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
        <Words long={openLabel} short={shortOpenLabel} />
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
  const button = (
    <AddButton
      label={<Words long={addLabel} short={shortAddLabel} />}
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
  return addTip ? <Tip label={addTip}>{button}</Tip> : button;
}

/** The long words from 1025px up, the short ones below, where there is no room. */
function Words({ long, short }: { long: string; short?: string }) {
  if (!short) return long;
  return (
    <>
      <span className="max-[1024px]:hidden">{long}</span>
      <span className="min-[1025px]:hidden">{short}</span>
    </>
  );
}

/** Under a result's name in its hint, when a collection already has it. */
const existsIn = (alsoIn?: string) =>
  alsoIn && `This title already exists in ${alsoIn}`;

/** A result as one compact row, for the list layout. */
export function ResultRow({
  result,
  runtime,
  alsoIn,
  added,
  adding,
  busy,
  onAdd,
  onOpen,
  addLabel,
  addTip,
  addedLabel,
  restore,
  label,
  children,
}: {
  result: SearchResult;
  addLabel?: string;
  addTip?: string;
  addedLabel?: string;
  restore?: boolean;
  /** Replaces the type, e.g. "Short film" for a movie of that length. */
  label?: string;
  runtime?: number;
  /** Collections that already list this film, known before adding it. */
  alsoIn?: string;
  added: boolean;
  adding: boolean;
  busy: boolean;
  onAdd: () => void;
  onOpen?: () => void;
  /** A question to answer before it can be added; replaces the button. */
  children?: ReactNode;
}) {
  const [info, setInfo] = useState(false);
  // A question to answer sits in the row's action space from 720px up, and
  // below that floats over the row: either way the row keeps its height and
  // nothing around it moves.
  const asking = Boolean(children);
  // Asking how many chapters closes the details that its button was pressed in.
  const [askedBefore, setAskedBefore] = useState(false);
  if (asking !== askedBefore) {
    setAskedBefore(asking);
    if (asking) setInfo(false);
  }
  const actionBox = useRef<HTMLSpanElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const wasAsking = useRef(false);
  useEffect(() => {
    if (asking) {
      // Brought into view once, only as far as it takes, gently.
      const calm = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      sheet.current?.scrollIntoView({
        block: "nearest",
        behavior: calm ? "auto" : "smooth",
      });
    } else if (wasAsking.current) {
      // Back on the button it came from.
      actionBox.current?.querySelector("button")?.focus();
    }
    wasAsking.current = asking;
  }, [asking]);
  return (
    <article
      // A click anywhere on the row opens its details, as on a card.
      onClick={() => !asking && setInfo(true)}
      className={cn(
        "group/row relative flex flex-col gap-3 rounded-lg border border-border bg-surface p-3 shadow-sm transition-[border-color,box-shadow] duration-(--dur-fast) ease-(--ease) focus-within:border-(--accent-line) hover:border-(--accent-line) hover:shadow-(--shadow-entry-hover) motion-reduce:transition-none",
        "cursor-pointer",
        // The check on an unusual total: the row grows to hold it, no more.
        "has-[[data-confirm-row]]:min-h-[196px] has-[[data-confirm-row]]:justify-center has-[[data-confirm-row]]:p-4",
        asking &&
          "cursor-auto border-transparent shadow-[0_0_0_2px_var(--accent),0_0_0_6px_var(--ring),0_14px_30px_-14px_var(--glow)] focus-within:border-transparent focus-within:shadow-[0_0_0_2px_var(--accent),0_0_0_6px_var(--ring),0_14px_30px_-14px_var(--glow)] hover:border-transparent hover:shadow-[0_0_0_2px_var(--accent),0_0_0_6px_var(--ring),0_14px_30px_-14px_var(--glow)]",
      )}
    >
      <div className="flex items-center gap-3 has-[[data-confirm-row]]:flex-wrap has-[[data-confirm-row]]:gap-4 @min-[960px]:has-[[data-confirm-row]]:flex-nowrap">
        <Tip label={result.title} detail={existsIn(alsoIn)}>
          <div className="flex min-w-0 flex-1 items-center gap-3 group-has-[[data-confirm-row]]/row:basis-[300px]">
            <Poster
              id={result.id}
              title={result.title}
              src={result.posterUrl}
              className="aspect-2/3 w-12 shrink-0 rounded-md group-has-[[data-confirm-row]]/row:w-14 sm:w-14"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <h2 className="line-clamp-2 min-w-0 text-[0.875rem] leading-snug font-semibold [overflow-wrap:anywhere]">
                {result.title}
              </h2>
              <p className="min-w-0 text-caption text-secondary">
                <Marquee>
                  {label ?? typeLabel(result.type)}
                  {result.year && ` · ${result.year}`}
                  {runtime && ` · ${duration(runtime)}`}
                  {result.rating && ` · ★ ${result.rating.toFixed(1)}`}
                </Marquee>
              </p>
              {result.genres && result.genres.length > 0 && (
                <>
                  <p className="min-w-0 text-caption text-muted group-has-[[data-confirm-row]]/row:hidden">
                    <Marquee>{result.genres.join(", ")}</Marquee>
                  </p>
                  {/* Beside the check it is cut short rather than sliding. */}
                  <p className="hidden min-w-0 truncate text-caption text-muted group-has-[[data-confirm-row]]/row:block">
                    {result.genres.join(", ")}
                  </p>
                </>
              )}
              {alsoIn && (
                <div className="-mt-1.5">
                  <RowRelation
                    relation={{ kind: "also", names: alsoIn }}
                    tinted={false}
                  />
                </div>
              )}
            </div>
          </div>
        </Tip>
        <span
          ref={actionBox}
          // Asking: gone from 720px up, where the form takes its place; kept
          // but unseen and unreachable below that, where the form floats.
          inert={asking}
          onClick={(event) => event.stopPropagation()}
          className={cn(
            asking && "max-[719.98px]:invisible min-[720px]:hidden",
            "group-has-[[data-confirm-row]]/row:hidden",
          )}
        >
          <ResultAction
            result={result}
            added={added}
            adding={adding}
            busy={busy}
            onAdd={onAdd}
            onOpen={onOpen}
            addLabel={addLabel}
            // On a phone the words are short and the button a little bigger.
            shortAddLabel={addLabel ? undefined : "Add"}
            shortOpenLabel="Open"
            addTip={addTip}
            addedLabel={addedLabel}
            restore={restore}
            // One exact width for every state, so the chevron stands in the same place on each row.
            className={cn(
              "shrink-0 justify-center px-3 whitespace-nowrap max-[1024px]:min-h-10 max-[1024px]:w-auto max-[1024px]:min-w-24 max-[1024px]:px-4 max-[1024px]:text-[0.875rem]",
              // Room for "Library and group".
              addLabel ? "w-48" : "w-44",
            )}
          />
        </span>
        {children && (
          // From 720px up it is a line at the right of the row, in the action's
          // place. Below, a sheet from the row's top, over the rows under it.
          <div
            ref={sheet}
            onClick={(event) => event.stopPropagation()}
            className="absolute top-2 right-2 left-2 z-[5] cursor-auto rounded-[16px] bg-surface p-3 shadow-[0_0_0_1px_var(--border),0_18px_40px_-10px_rgb(28_24_48/0.45)] has-[[data-confirm-row]]:static has-[[data-confirm-row]]:order-last has-[[data-confirm-row]]:w-full has-[[data-confirm-row]]:rounded-none has-[[data-confirm-row]]:bg-transparent has-[[data-confirm-row]]:p-0 has-[[data-confirm-row]]:shadow-none motion-safe:animate-[sheet-up_150ms_ease-out] min-[720px]:static min-[720px]:order-last min-[720px]:shrink-0 min-[720px]:rounded-none min-[720px]:bg-transparent min-[720px]:p-0 min-[720px]:shadow-none @min-[960px]:has-[[data-confirm-row]]:w-[560px] @min-[960px]:has-[[data-confirm-row]]:shrink-0"
          >
            {children}
          </div>
        )}
      </div>
      {info && (
        <ResultInfo
          result={result}
          runtime={runtime}
          label={label}
          onClose={() => setInfo(false)}
          footer={
            children ? undefined : (
              <ResultAction
                result={result}
                added={added}
                adding={adding}
                busy={busy}
                onAdd={onAdd}
                onOpen={onOpen}
                addLabel={addLabel}
                addTip={addTip}
                addedLabel={addedLabel}
                restore={restore}
                className="min-h-11 px-5"
              />
            )
          }
        />
      )}
    </article>
  );
}

export function ResultCard({
  result,
  runtime,
  alsoIn,
  added,
  adding,
  busy,
  onAdd,
  onOpen,
  label,
  addLabel,
  addTip,
  addedLabel,
  children,
}: {
  result: SearchResult;
  /** Replaces the type, e.g. "Short film" for a movie of that length. */
  label?: string;
  /** The words on the Add button, when it adds to something else. */
  addLabel?: string;
  /** A hover hint for the Add button. */
  addTip?: string;
  /** The words once it is there already, shown disabled with a tick. */
  addedLabel?: string;
  /** Movies only, in minutes, once known. */
  runtime?: number;
  /** Collections that already list this film, known before adding it. */
  alsoIn?: string;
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
  // The same tile as the library's grid: the poster on top, the name and a
  // line of facts below, and the Add button under them. A click anywhere else
  // opens its details, with the Add button there too.
  const [info, setInfo] = useState(false);
  // A question to answer is a sheet over the card: the card keeps
  // all it had, so opening it moves nothing else on the page.
  const asking = Boolean(children);
  // Asking how many chapters closes the details that its button was pressed in.
  const [askedBefore, setAskedBefore] = useState(false);
  if (asking !== askedBefore) {
    setAskedBefore(asking);
    if (asking) setInfo(false);
  }
  const card = useRef<HTMLElement>(null);
  const actionBox = useRef<HTMLDivElement>(null);
  const wasAsking = useRef(false);
  useEffect(() => {
    if (asking) {
      // Brought into view once, only as far as it takes, gently.
      const calm = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      card.current?.scrollIntoView({
        block: "nearest",
        behavior: calm ? "auto" : "smooth",
      });
    } else if (wasAsking.current) {
      // Back on the button it came from.
      actionBox.current
        ?.querySelector("button")
        ?.focus({ preventScroll: true });
    }
    wasAsking.current = asking;
  }, [asking]);
  const action = {
    result,
    added,
    adding,
    busy,
    onAdd,
    onOpen,
    addLabel,
    addTip,
    addedLabel,
  };
  const meta = [
    label ?? typeLabel(result.type),
    result.year,
    runtime && duration(runtime),
    result.rating && `★ ${result.rating.toFixed(1)}`,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <article
      ref={card}
      // The whole tile opens the details, for a mouse. The title does the same
      // for keyboards and screen readers. While the sheet is open it does not.
      onClick={() => !asking && setInfo(true)}
      className={cn(
        "group relative flex min-w-0 cursor-pointer flex-col rounded-[20px] border border-transparent px-2 pt-2 pb-3 transition-[background-color,border-color,box-shadow] duration-(--dur-fast) ease-(--ease) focus-within:border-(--accent-line) focus-within:bg-surface focus-within:shadow-(--shadow-entry-hover) hover:border-(--accent-line) hover:bg-surface hover:shadow-(--shadow-entry-hover) motion-reduce:transition-none",
        // The sheet covers the whole tile and draws its own edge.
        // It can be shorter than the tile, so the tile shows no edge of its own.
        asking &&
          "cursor-auto focus-within:border-transparent focus-within:bg-transparent focus-within:shadow-none hover:border-transparent hover:bg-transparent hover:shadow-none",
      )}
    >
      <span
        aria-hidden="true"
        className="relative block aspect-2/3 w-full overflow-hidden rounded-md bg-hover shadow-(--shadow-poster-row)"
      >
        <Poster
          id={result.id}
          title={result.title}
          src={result.posterUrl}
          className="absolute inset-0 size-full rounded-none text-large-title"
        />
      </span>
      <div
        // Kept in the card, so it stays as tall; not seen or reached meanwhile.
        inert={asking}
        className={cn("mt-2.5 flex min-w-0 flex-col", asking && "invisible")}
      >
        <h2 className="text-[0.84375rem] leading-[1.3] font-semibold">
          <Tip label={result.title} detail={existsIn(alsoIn)}>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-label={`Details: ${result.title}`}
              // Its `after` layer covers the tile; the Add button sits above it.
              className="block w-full cursor-pointer rounded-sm text-left outline-none after:absolute after:inset-0 after:rounded-[20px] focus-visible:shadow-[0_0_0_3px_var(--ring)]"
            >
              <span className="line-clamp-2 [overflow-wrap:anywhere]">
                {result.title}
              </span>
            </button>
          </Tip>
        </h2>
        {meta && (
          <p className="mt-[3px] min-w-0 text-[0.75rem] text-secondary">
            <Marquee>{meta}</Marquee>
          </p>
        )}
        {alsoIn && (
          <CardRelation
            relation={{ kind: "also", names: alsoIn }}
            onOpen={() => setInfo(true)}
            quiet
          />
        )}
      </div>
      <div
        ref={actionBox}
        inert={asking}
        onClick={(event) => event.stopPropagation()}
        className={cn("relative z-10 flex", asking && "invisible")}
      >
        <ResultAction
          {...action}
          className="mt-2.5 h-auto min-h-10 w-full justify-center gap-2 px-3 py-2 text-[13px] leading-tight whitespace-nowrap max-[1024px]:min-h-8 max-[1024px]:py-1.5 max-[1024px]:text-[13px] [&_svg]:shrink-0 max-[1024px]:[&_svg]:size-3.5"
        />
      </div>
      {children && (
        // Over the whole tile, and a little past it. Should it need more room
        // it grows down, over the row below, so nothing moves.
        <div
          onClick={(event) => event.stopPropagation()}
          className="absolute -top-[7px] -right-[7px] -left-[7px] z-20 flex min-h-[calc(100%+14px)] cursor-auto flex-col rounded-[20px] bg-surface p-3 shadow-[0_0_0_1.5px_var(--accent),0_18px_36px_-14px_rgb(28_24_48/0.45)] has-[[data-confirm]]:min-h-0 motion-safe:animate-[sheet-pop_120ms_ease-out]"
        >
          {children}
        </div>
      )}
      {info && (
        <ResultInfo
          result={result}
          runtime={runtime}
          label={label}
          onClose={() => setInfo(false)}
          footer={
            children ? undefined : (
              <ResultAction {...action} className="min-h-11 px-5" />
            )
          }
        />
      )}
    </article>
  );
}
