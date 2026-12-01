import { useEffect, useRef, useState, type MouseEvent } from "react";
import { PencilIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/**
 * Covers a poster and opens its choices. The pencil shows on hover or keyboard
 * focus; on touch screens the first tap shows it and the next one opens.
 */
export function PosterButton({
  hasPoster,
  onOpen,
  label = hasPoster ? "Change poster" : "Add poster",
  className,
}: {
  hasPoster: boolean;
  onOpen: () => void;
  /** For other pictures that are changed the same way. */
  label?: string;
  /** Shape and where the pencil sits, if not a poster's. */
  className?: string;
}) {
  const [revealed, setRevealed] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  // A tap anywhere else puts the pencil away.
  useEffect(() => {
    if (!revealed) return;
    const hide = (event: PointerEvent) => {
      if (!button.current?.contains(event.target as Node)) setRevealed(false);
    };
    document.addEventListener("pointerdown", hide);
    return () => document.removeEventListener("pointerdown", hide);
  }, [revealed]);

  const click = (event: MouseEvent) => {
    // `detail` is 0 for a keyboard, which opens at once.
    const touch =
      event.detail > 0 && window.matchMedia("(hover: none)").matches;
    // With no poster, "Add poster" is already showing.
    if (hasPoster && touch && !revealed) return setRevealed(true);
    setRevealed(false);
    onOpen();
  };

  return (
    <button
      ref={button}
      type="button"
      onClick={click}
      aria-label={label}
      className={cn(
        "group absolute inset-0 flex items-end justify-center rounded-md p-1.5",
        className,
      )}
    >
      {hasPoster ? (
        <span
          className={cn(
            "ml-auto rounded-sm bg-raised p-1 text-primary shadow-sm transition-opacity duration-(--dur-fast) ease-(--ease) group-hover:opacity-100 group-focus-visible:opacity-100",
            revealed ? "opacity-100" : "opacity-0",
          )}
        >
          <PencilIcon />
        </span>
      ) : (
        <span className="rounded-sm bg-raised px-2 py-1 text-caption font-medium text-primary shadow-sm">
          Add poster
        </span>
      )}
    </button>
  );
}
