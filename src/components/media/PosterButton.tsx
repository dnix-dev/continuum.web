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
  onEnlarge,
  className,
}: {
  hasPoster: boolean;
  onOpen: () => void;
  /** For other pictures that are changed the same way. */
  label?: string;
  /**
   * With a poster, tapping the picture itself shows it larger, and only the
   * pencil opens the choices; the pencil is then always on show on touch screens.
   */
  onEnlarge?: () => void;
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

  if (onEnlarge && hasPoster) {
    return (
      <div className={cn("group absolute inset-0", className)}>
        <button
          type="button"
          aria-label="View poster larger"
          onClick={onEnlarge}
          className="absolute inset-0 cursor-zoom-in rounded-md"
        />
        <button
          type="button"
          aria-label={label}
          title={label}
          onClick={onOpen}
          className="absolute right-1.5 bottom-1.5 rounded-sm bg-raised p-2 text-primary opacity-0 shadow-sm transition-opacity duration-(--dur-fast) ease-(--ease) group-hover:opacity-100 focus-visible:opacity-100 max-[1024px]:hidden [@media(hover:none)]:opacity-100"
        >
          <PencilIcon />
        </button>
      </div>
    );
  }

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
            "ml-auto rounded-sm bg-raised p-1 text-primary shadow-sm transition-opacity duration-(--dur-fast) ease-(--ease) group-hover:opacity-100 group-focus-visible:opacity-100 max-[1024px]:hidden",
            revealed ? "opacity-100" : "opacity-0",
          )}
        >
          <PencilIcon />
        </span>
      ) : (
        // A solid raised base under the hover tint, so the label reads on any poster.
        <span className="w-full rounded-sm bg-raised">
          <span className="block rounded-sm bg-hover px-2 py-1 text-center text-caption font-medium text-primary">
            Add poster
          </span>
        </span>
      )}
    </button>
  );
}
