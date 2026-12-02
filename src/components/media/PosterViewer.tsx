"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useState } from "react";
import { CloseIcon, PencilIcon } from "@/components/ui/icons";

const BUTTON =
  "absolute rounded-sm bg-raised p-2 text-primary shadow-sm transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-hover";

/**
 * A poster shown as large as the screen allows, whole: the box takes the
 * picture's own shape, so nothing is cut off. 90% of the screen's height on a
 * phone, 80% from 640px. Escape or a tap outside closes it.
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

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-30 bg-backdrop" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2 outline-hidden">
          <Dialog.Title className="sr-only">Poster for {title}</Dialog.Title>
          <div
            // Tall as allowed, or as tall as the width allows for this shape
            // (1rem of margin across); the box then fits the picture exactly.
            style={{ "--ratio": ratio } as React.CSSProperties}
            className="relative [aspect-ratio:var(--ratio)] h-[min(var(--room),calc((100vw-1rem)/var(--ratio)))] [--room:90dvh] sm:[--room:80dvh]"
          >
            {/* The source's own picture; sizes are theirs, so none is chosen here. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={`Poster for ${title}`}
              referrerPolicy="no-referrer"
              onLoad={(e) => {
                const { naturalWidth, naturalHeight } = e.currentTarget;
                if (naturalWidth && naturalHeight)
                  setRatio(naturalWidth / naturalHeight);
              }}
              className="size-full rounded-lg object-contain shadow-lg"
            />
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
