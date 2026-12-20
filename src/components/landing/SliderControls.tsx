import { ChevronIcon, PauseIcon, PlayIcon } from "@/components/ui/icons";
import { IconButton } from "@/components/ui/IconButton";
import { cn } from "@/lib/cn";

// Round, light buttons with a soft shadow, as in the mockup.
// Sizes follow the deck (--deck-w, set in Showcase), so a small deck gets
// smaller controls.
const ROUND =
  "size-[clamp(2rem,calc(var(--deck-w)*0.14),2.75rem)] rounded-full border border-border bg-surface text-primary shadow-md hover:bg-surface hover:shadow-lg [&_svg]:size-[clamp(0.875rem,calc(var(--deck-w)*0.07),1.25rem)]";

export function SliderControls({
  labels,
  index,
  paused,
  canPlay,
  onSelect,
  onTogglePaused,
}: {
  labels: string[];
  index: number;
  paused: boolean;
  canPlay: boolean;
  onSelect: (index: number) => void;
  onTogglePaused: () => void;
}) {
  return (
    // On a phone the box steps aside, so the dots, the note above and the pause
    // button share one row; the arrows go, as a swipe does their job.
    <div className="relative flex w-fit items-center justify-center gap-[clamp(0.5rem,calc(var(--deck-w)*0.07),1.25rem)] max-sm:contents xl:mx-auto">
      <IconButton
        label="Previous"
        onClick={() => onSelect(index - 1)}
        className={cn("rotate-180", ROUND, "max-sm:hidden")}
      >
        <ChevronIcon />
      </IconButton>
      <div className="flex items-center max-sm:order-1">
        {labels.map((label, i) => (
          <button
            // By place: two titles can share a name (One Piece, twice).
            key={i}
            type="button"
            aria-label={`Show ${label}`}
            aria-current={i === index ? "true" : undefined}
            onClick={() => onSelect(i)}
            className="flex h-[clamp(1.5rem,calc(var(--deck-w)*0.08),2rem)] w-[clamp(1.25rem,calc(var(--deck-w)*0.075),1.5rem)] items-center justify-center rounded-full max-sm:relative max-sm:h-7 max-sm:w-[11px] max-sm:after:absolute max-sm:after:inset-x-0 max-sm:after:-inset-y-2 max-sm:aria-[current=true]:w-6"
          >
            <span
              className={cn(
                "h-[clamp(0.375rem,calc(var(--deck-w)*0.03),0.5rem)] rounded-full transition-all duration-(--dur-base) ease-(--ease) max-sm:h-1.5",
                i === index
                  ? "w-[clamp(0.9rem,calc(var(--deck-w)*0.06),1.25rem)] bg-accent max-sm:w-[18px]"
                  : "w-[clamp(0.375rem,calc(var(--deck-w)*0.03),0.5rem)] bg-(--text-muted)/45 max-sm:w-1.5",
              )}
            />
          </button>
        ))}
      </div>
      <IconButton
        label="Next"
        onClick={() => onSelect(index + 1)}
        className={cn(ROUND, "max-sm:hidden")}
      >
        <ChevronIcon />
      </IconButton>
      {canPlay && (
        // Beside the row, not in it, so the arrows and dots stay centred.
        <IconButton
          label={paused ? "Play carousel" : "Pause carousel"}
          aria-pressed={paused}
          onClick={onTogglePaused}
          className="absolute left-full ml-2 max-sm:relative max-sm:left-0 max-sm:order-3 max-sm:ml-0 max-sm:size-7 max-sm:rounded-full max-sm:bg-(--tile-glass) max-sm:shadow-[0_0_0_1px_var(--border)] max-sm:after:absolute max-sm:after:-inset-2 max-sm:[&_svg]:size-3.5"
        >
          {paused ? <PlayIcon /> : <PauseIcon />}
        </IconButton>
      )}
    </div>
  );
}
