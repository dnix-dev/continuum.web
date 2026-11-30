import { PauseIcon, PlayIcon } from "@/components/ui/icons";
import { IconButton } from "@/components/ui/IconButton";
import { cn } from "@/lib/cn";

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
    <div className="flex items-center justify-center">
      {labels.map((label, i) => (
        <button
          key={label}
          type="button"
          aria-label={`Show ${label}`}
          aria-current={i === index ? "true" : undefined}
          onClick={() => onSelect(i)}
          className="flex size-11 items-center justify-center rounded-full"
        >
          <span
            className={cn(
              "h-2 rounded-full transition-all duration-(--dur-base) ease-(--ease)",
              i === index ? "w-5 bg-accent" : "w-2 bg-(--text-muted)",
            )}
          />
        </button>
      ))}
      {canPlay && (
        <IconButton
          label={paused ? "Play slideshow" : "Pause slideshow"}
          onClick={onTogglePaused}
        >
          {paused ? <PlayIcon /> : <PauseIcon />}
        </IconButton>
      )}
    </div>
  );
}
