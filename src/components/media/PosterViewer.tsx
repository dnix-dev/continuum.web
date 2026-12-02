"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { CloseIcon, PencilIcon } from "@/components/ui/icons";
import { usePosterGestures } from "./usePosterGestures";

const BUTTON =
  "absolute rounded-sm bg-raised p-2 text-primary shadow-sm transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-hover";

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
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-30 bg-backdrop" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2 outline-hidden">
          <Dialog.Title className="sr-only">Poster for {title}</Dialog.Title>
          <div
            ref={box}
            // Tall as allowed, or as tall as 90% of the width allows for this shape
            // (90% of the screen across); the box then fits the picture exactly.
            style={{ "--ratio": ratio, ...boxStyle } as React.CSSProperties}
            {...handlers}
            className={cn(
              "relative [aspect-ratio:var(--ratio)] h-[min(var(--room),calc((90vw)/var(--ratio)))] touch-none [--room:90dvh] sm:[--room:80dvh]",
              // A zoomed picture can be dragged with a mouse.
              zoomed && "cursor-grab active:cursor-grabbing",
            )}
          >
            {/* Clips the picture when it is zoomed, so it stays within the box. */}
            <div className="absolute inset-0 overflow-hidden rounded-lg shadow-lg">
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
            <button
              type="button"
              aria-label="Close"
              title="Close"
              onClick={onClose}
              className={`${BUTTON} top-3 right-3`}
            >
              <CloseIcon />
            </button>
            {onChange && (
              <button
                type="button"
                aria-label="Change poster"
                title="Change poster"
                onClick={onChange}
                className={`${BUTTON} right-3 bottom-3`}
              >
                <PencilIcon />
              </button>
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
