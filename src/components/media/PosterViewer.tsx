"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { Lightbox } from "@/components/ui/modal/Lightbox";
import { usePosterGestures } from "./usePosterGestures";

/**
 * A poster shown as large as the screen allows, whole: the box takes the
 * picture's own shape, so nothing is cut off. 90% of the screen's height on a
 * phone, 80% from 640px. Pinch or double-tap to zoom and drag to look around (the wheel, a
 * double click and a drag with a mouse);
 * a pull down (when not zoomed), a tap outside or Escape closes it.
 */
export function PosterViewer({
  title,
  src,
  onClose,
  onChange,
}: {
  title: string;
  src: string;
  onClose: () => void;
  /** Closes this and opens the poster choices; adds the pencil on the picture. */
  onChange?: () => void;
}) {
  // Width over height. A poster's usual 2:3 until the picture says otherwise.
  const [ratio, setRatio] = useState(2 / 3);
  const box = useRef<HTMLDivElement>(null);
  const { handlers, boxStyle, pictureStyle, zoomed } = usePosterGestures(
    box,
    onClose,
  );

  return (
    <Lightbox
      title={`Poster for ${title}`}
      onClose={onClose}
      onEdit={onChange}
      editLabel="Change poster"
    >
      <div
        ref={box}
        // As tall as 88% of the screen, or as 92% of the width allows for this
        // shape; the box then fits the picture exactly.
        style={{ "--ratio": ratio, ...boxStyle } as React.CSSProperties}
        {...handlers}
        className={cn(
          "relative [aspect-ratio:var(--ratio)] h-[min(88dvh,calc(92vw/var(--ratio)))] touch-none",
          // A zoomed picture can be dragged with a mouse.
          zoomed && "cursor-grab active:cursor-grabbing",
        )}
      >
        {/* Clips the picture when it is zoomed, so it stays within the box. */}
        <div className="absolute inset-0 overflow-hidden rounded-lg">
          {/* The source's own picture; sizes are theirs, so none is chosen here. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={`Poster for ${title}`}
            referrerPolicy="no-referrer"
            draggable={false}
            style={pictureStyle}
            onLoad={(e) => {
              const { naturalWidth, naturalHeight } = e.currentTarget;
              if (naturalWidth && naturalHeight)
                setRatio(naturalWidth / naturalHeight);
            }}
            className="size-full object-contain select-none"
          />
        </div>
      </div>
    </Lightbox>
  );
}
