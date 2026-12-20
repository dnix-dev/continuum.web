import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  TrashIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { DeletedEpisode } from "@/lib/episodeCheck";
import { DeletedRow } from "./DeletedRow";

const RING = "outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";

/**
 * "Chapters 199–201", or "Season 2 · Episodes 3–5", when they run on from each
 * other in one season; else nothing.
 */
function rangeOf(noun: string, deleted: DeletedEpisode[]) {
  const [{ season }] = deleted;
  if (deleted.some((one) => one.season !== season || one.number === undefined))
    return "";
  const sorted = deleted.map((one) => one.number!).toSorted((a, b) => a - b);
  if (sorted.some((n, i) => i > 0 && n !== sorted[i - 1] + 1)) return "";
  const word = `${noun[0].toUpperCase()}${noun.slice(1)}`;
  const run =
    sorted.length === 1
      ? `${word} ${sorted[0]}`
      : `${word}s ${sorted[0]}–${sorted.at(-1)}`;
  return season ? `Season ${season} · ${run}` : run;
}

/**
 * The strip over a list when the source still has entries that were deleted
 * from it: all of them back at once, or one by one.
 */
export function DeletedChapters({
  noun,
  deleted,
  restoring,
  onRestore,
}: {
  noun: string;
  deleted: DeletedEpisode[];
  restoring: boolean;
  onRestore: (entries: DeletedEpisode[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const strip = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  // The row whose Restore was pressed, to carry focus to the one after it.
  const pressed = useRef<number>(undefined);

  useEffect(() => {
    const at = pressed.current;
    if (at === undefined) return;
    pressed.current = undefined;
    const buttons = list.current?.querySelectorAll("button");
    buttons?.[Math.min(at, buttons.length - 1)]?.focus();
  }, [deleted.length]);

  // Once the last is back the strip goes, so focus moves on to what follows.
  const leave = () => {
    const next = [...document.querySelectorAll<HTMLElement>("button")].find(
      (button) =>
        !strip.current?.contains(button) &&
        strip.current!.compareDocumentPosition(button) &
          Node.DOCUMENT_POSITION_FOLLOWING,
    );
    next?.focus({ preventScroll: true });
  };
  const restore = (entries: DeletedEpisode[], at?: number) => {
    if (restoring) return;
    if (entries.length === deleted.length) leave();
    else pressed.current = at;
    onRestore(entries);
  };

  const count = deleted.length;
  const many = count === 1 ? noun : `${noun}s`;
  const range = rangeOf(noun, deleted);
  const back = `restore to add ${count === 1 ? "it" : "them"} back`;
  const Chevron = open ? ChevronUpIcon : ChevronDownIcon;

  return (
    <section
      ref={strip}
      aria-label={`Deleted ${noun}s`}
      className="rounded-[16px] bg-(--ending-bg) py-2.5 pr-2.5 pl-3 shadow-[inset_0_0_0_1px_var(--ending-border)]"
    >
      <div className="flex items-center gap-3 max-sm:flex-wrap max-sm:gap-y-2.5">
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-(--ending-tile) text-(--ending-icon) shadow-[inset_0_0_0_1px_var(--ending-border)] [&_svg]:size-[18px]"
        >
          <TrashIcon />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-bold text-primary">
            {count} deleted {many} still listed by the source
          </p>
          <p className="text-[12.5px] text-(--ending-text)">
            {range
              ? `${range} · ${back}`
              : `${back[0].toUpperCase()}${back.slice(1)}`}
          </p>
        </div>
        <div className="flex gap-2 max-sm:basis-full">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={listId}
            onClick={() => setOpen(!open)}
            className={cn(
              "inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-[12px] bg-surface px-3.5 text-[13.5px] font-semibold text-(--ending-ink) shadow-[inset_0_0_0_1px_var(--ending-border)] max-sm:h-12 [&_svg]:size-3.5",
              RING,
            )}
          >
            Review
            <Chevron />
          </button>
          <Button
            aria-disabled={restoring || undefined}
            aria-label={`Restore all ${count} deleted ${many}`}
            onClick={() => restore(deleted)}
            className={cn(
              "min-h-10 rounded-[12px] px-3.5 text-[14px] font-semibold shadow-[0_6px_16px_-4px_var(--glow)] max-sm:min-h-12 max-sm:flex-1 sm:ml-2",
              RING,
              restoring && "opacity-50",
            )}
          >
            Restore all
            <span className="inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-surface px-1.5 text-xs font-bold text-(--accent-strong)">
              {count}
            </span>
          </Button>
        </div>
      </div>
      <ul
        ref={list}
        id={listId}
        hidden={!open}
        className="mt-2.5 max-h-[312px] overflow-y-auto rounded-[12px] bg-surface shadow-[inset_0_0_0_1px_var(--ending-border)]"
      >
        {deleted.map((one, at) => (
          <DeletedRow
            key={one.id}
            noun={noun}
            entry={one}
            busy={restoring}
            onRestore={() => restore([one], at)}
          />
        ))}
      </ul>
    </section>
  );
}
