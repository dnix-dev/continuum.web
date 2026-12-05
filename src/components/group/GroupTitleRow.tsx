import { MarkNextButton } from "@/components/media/ContinueFrom";
import { PickMark, PickStatus } from "@/components/group/PickMarks";
import { Poster } from "@/components/media/Poster";
import { StatusPill } from "@/components/ui/StatusPill";
import { CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { entryParts, progressWords } from "@/lib/entries";
import { getContinueFrom } from "@/lib/getContinueFrom";
import { typeLabel } from "@/lib/mediaTypes";
import { statusOf } from "@/lib/status";
import type { Entry, MediaItem } from "@/types/media";

/**
 * A title in a group as one compact row: the cover, the name, its type and what
 * is next, and the button that marks it. The row's name and cover open the title.
 */
export function GroupTitleRow({
  item,
  onOpen,
  onMarkNext,
  selection,
}: {
  item: MediaItem;
  onOpen: () => void;
  onMarkNext: (entry: Entry) => void;
  /** While titles are picked to leave the group: the row toggles instead. */
  selection?: { checked: boolean; onToggle: () => void };
}) {
  const open = selection ? selection.onToggle : onOpen;
  const next = getContinueFrom(item);
  const nextParts = next && entryParts(item.type, next);
  const words = progressWords(item.type);
  const total = item.entries.length;
  const watched = item.entries.filter((entry) => entry.watched).length;
  const detail = [typeLabel(item.type), item.tag].filter(Boolean).join(" · ");
  const focus = "outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";

  return (
    <article
      aria-label={item.title}
      className="relative isolate flex items-center gap-3.5 rounded-[16px] border border-border bg-surface p-2.5 shadow-sm min-[720px]:p-3"
    >
      <button
        type="button"
        onClick={open}
        aria-label={`Open ${item.title}`}
        aria-pressed={selection ? selection.checked : undefined}
        className={cn(
          "h-16 w-11 shrink-0 rounded-[10px] min-[720px]:h-[72px] min-[720px]:w-12",
          focus,
        )}
      >
        <Poster
          id={item.id}
          title={item.title}
          src={item.posterUrl}
          eager
          className="aspect-auto size-full rounded-[10px]"
        />
      </button>
      <div className="flex min-w-0 flex-1 flex-col">
        <button
          type="button"
          onClick={open}
          aria-pressed={selection ? selection.checked : undefined}
          title={item.title}
          // Its `after` layer covers the row, so a click anywhere opens it.
          className={cn(
            "block w-full cursor-pointer truncate rounded-sm text-left text-[15px] font-bold after:absolute after:inset-0 after:rounded-[16px]",
            focus,
          )}
        >
          {item.title}
        </button>
        <p className="mt-0.5 truncate text-[13px] text-secondary">
          {detail}
          {total > 1 && (
            <>
              {" · "}
              {watched} of {total} {words.done}
            </>
          )}
        </p>
        <p className="mt-0.5 truncate text-[13px] text-muted">
          {nextParts
            ? `Next: ${nextParts.code}${nextParts.name ? ` · ${nextParts.name}` : ""}`
            : "All caught up"}
        </p>
      </div>
      {/* While picking, the words and buttons go: the status is an icon alone. */}
      {selection ? (
        <span className="relative z-10 mr-16 shrink-0">
          <PickStatus status={statusOf(item.entries)} />
        </span>
      ) : (
        <div className="relative z-10 flex shrink-0 items-center gap-2 max-[719px]:hidden">
          <StatusPill status={statusOf(item.entries)} />
          {next ? (
            <MarkNextButton
              item={item}
              onMarkNext={onMarkNext}
              className="h-10 min-h-0 rounded-[12px] px-3.5 text-sm font-semibold [&_svg]:size-4"
            />
          ) : (
            <p className="inline-flex h-10 items-center gap-2 rounded-[12px] bg-accent-soft px-3.5 text-sm font-semibold text-accent-hover [&_svg]:size-4">
              <CheckIcon />
              All done
            </p>
          )}
        </div>
      )}
      {selection && (
        <span className="pointer-events-none absolute top-1/2 right-3 z-20 -translate-y-1/2">
          <PickMark picked={selection.checked} />
        </span>
      )}
    </article>
  );
}
