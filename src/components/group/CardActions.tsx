"use client";

import { useMarkDelay } from "@/components/media/MarkButton";
import {
  BookIcon,
  CheckIcon,
  DoneIcon,
  EyeIcon,
  HeadphonesIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { progressWords } from "@/lib/entries";
import { typeInfo } from "@/lib/mediaTypes";
import type { MediaType } from "@/types/media";

const KINDS = {
  watch: <EyeIcon />,
  read: <BookIcon />,
  listen: <HeadphonesIcon />,
  complete: null,
};

const RING = "outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";

/**
 * A grid card's Mark button: the double check, the words, and the kind of
 * marking as a tile set into its right end. The tile is a button of its own
 * lying over the other, never inside it; both mark the next one.
 */
export function CardActions({
  type,
  title,
  onMark,
  primary,
}: {
  type: MediaType;
  title: string;
  onMark: () => void;
  /** Solid: the next thing to do in the group. */
  primary: boolean;
}) {
  const { marked, press } = useMarkDelay(onMark);
  const { done } = progressWords(type);
  const kind = KINDS[typeInfo(type).action];
  const label = `Mark ${done}: ${title}`;
  return (
    // Its own width decides whether there is room for the double check.
    <div role="group" aria-label={label} className="@container relative h-10">
      <button
        type="button"
        onClick={press}
        aria-disabled={marked || undefined}
        aria-label={label}
        className={cn(
          RING,
          "flex size-full items-center justify-center rounded-[12px] text-[13px] font-semibold whitespace-nowrap transition-[background-color,box-shadow] duration-(--dur-fast) motion-reduce:transition-none sm:text-[14px]",
          kind ? "pr-9 pl-2" : "px-2",
          // Room for the check, level with the tile, on all but narrow cards.
          kind && "sm:@min-[168px]:pr-[38px] sm:@min-[168px]:pl-[34px]",
          kind && "sm:@min-[190px]:px-10",
          primary
            ? "bg-accent text-on-accent shadow-(--shadow-cta) hover:bg-accent-hover"
            : "bg-(--soft) text-(--accent-strong) shadow-[inset_0_0_0_1px_var(--bord)] hover:bg-[color-mix(in_srgb,var(--accent)_16%,var(--surface))]",
        )}
      >
        <span
          aria-hidden="true"
          className="absolute top-1/2 left-3 hidden -translate-y-1/2 sm:@min-[168px]:flex sm:@min-[190px]:left-3.5 [&_svg]:size-4"
        >
          {marked ? <CheckIcon /> : <DoneIcon />}
        </span>
        <span className="min-w-0 flex-1 truncate text-center">
          {marked ? "Marked" : `Mark ${done}`}
        </span>
      </button>
      {kind && (
        <button
          type="button"
          onClick={press}
          aria-disabled={marked || undefined}
          aria-label={label}
          title={`Mark ${done}`}
          className={cn(
            RING,
            // 28px to see; 36px to hit.
            "absolute top-1.5 right-1.5 flex size-7 items-center justify-center rounded-[9px] bg-(--pill-bg-solid) text-(--pill-ink) transition-[scale] duration-(--dur-fast) before:absolute before:-inset-1 motion-safe:hover:scale-105 [&_svg]:size-[15px]",
            primary
              ? "shadow-(--shadow-deck-pill)"
              : "shadow-[inset_0_0_0_1px_var(--bord)]",
          )}
        >
          {kind}
        </button>
      )}
      <span role="status" className="sr-only">
        {marked ? "Marked" : ""}
      </span>
    </div>
  );
}
